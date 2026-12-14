/**
 * OsmMap — OpenStreetMap map (Leaflet in a WebView). Works with no API key.
 */
import React, { useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { View, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

export type OsmMarker = {
  id: string;
  lat: number;
  lng: number;
  emoji?: string;
  color?: string;
  label?: string;
  draggable?: boolean;
};

export type OsmPoint = { lat: number; lng: number };

export type OsmMapHandle = {
  animateTo: (lat: number, lng: number, zoom?: number) => void;
  fitToMarkers: (ids?: string[], padding?: number) => void;
};

type Props = {
  style?: any;
  markers?: OsmMarker[];
  polyline?: OsmPoint[];
  polylineColor?: string;
  userLocation?: OsmPoint | null;
  onPress?: (lat: number, lng: number) => void;
  onMarkerPress?: (id: string) => void;
  onMarkerDrag?: (id: string, lat: number, lng: number) => void;
};

const HTML = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0;padding:0;background:#0B1F4B}.mk{background:none;border:none}</style>
</head><body><div id="map"></div>
<script>
var map=L.map('map',{zoomControl:false}).setView([33.5731,-7.5898],12);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
L.control.zoom({position:'bottomright'}).addTo(map);
var g=L.layerGroup().addTo(map);
var lastState=null;
function post(o){window.ReactNativeWebView.postMessage(JSON.stringify(o));}
function icon(m){
  var e=m.emoji||'\\ud83d\\udccd';var c=m.color||'#0B1F4B';
  return L.divIcon({className:'mk',html:'<div style="width:38px;height:38px;border-radius:50%;background:'+c+';border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-size:19px">'+e+'</div>',iconSize:[38,38],iconAnchor:[19,38]});
}
function sync(d){
  lastState=d;
  g.clearLayers();
  (d.markers||[]).forEach(function(m){
    var mk=L.marker([m.lat,m.lng],{icon:icon(m),draggable:!!m.draggable}).addTo(g);
    if(m.label){mk.bindTooltip(m.label,{direction:'top',offset:[0,-30]});}
    mk.on('click',function(){post({t:'press',id:m.id});});
    mk.on('dragend',function(ev){var ll=ev.target.getLatLng();post({t:'drag',id:m.id,lat:ll.lat,lng:ll.lng});});
  });
  if(d.polyline&&d.polyline.length>1){
    L.polyline(d.polyline.map(function(p){return[p.lat,p.lng];}),{color:d.polylineColor||'#0B1F4B',weight:4,dashArray:'8 8'}).addTo(g);
  }
  if(d.user){
    L.circleMarker([d.user.lat,d.user.lng],{radius:9,color:'#fff',weight:3,fillColor:'#2563eb',fillOpacity:1}).addTo(g);
  }
}
map.on('click',function(ev){post({t:'click',lat:ev.latlng.lat,lng:ev.latlng.lng});});
window.addEventListener('message',function(ev){
  var d;try{d=JSON.parse(ev.data);}catch(e){return;}
  if(!d||!d.t)return;
  if(d.t==='sync'){sync(d);}
  else if(d.t==='fly'){map.flyTo([d.lat,d.lng],d.zoom||15);}
  else if(d.t==='fit'){
    var all=(lastState&&lastState.markers)||[];var pts=[];
    for(var i=0;i<all.length;i++){if(!d.ids||d.ids.indexOf(all[i].id)>=0){pts.push([all[i].lat,all[i].lng]);}}
    if(lastState&&lastState.user){pts.push([lastState.user.lat,lastState.user.lng]);}
    if(pts.length===1){map.flyTo(pts[0],15);}
    else if(pts.length>1){try{map.flyToBounds(L.latLngBounds(pts).pad(0.25));}catch(e){}}
  }
});
post({t:'ready'});
</script></body></html>`;

export const OsmMap = forwardRef<OsmMapHandle, Props>(function OsmMap(props, ref) {
  const {
    style,
    markers = [],
    polyline = [],
    polylineColor,
    userLocation,
    onPress,
    onMarkerPress,
    onMarkerDrag,
  } = props;

  const wv = useRef<any>(null);
  const ready = useRef(false);
  const cbs = useRef({ onPress, onMarkerPress, onMarkerDrag });
  cbs.current = { onPress, onMarkerPress, onMarkerDrag };

  const mKey = JSON.stringify(markers);
  const pKey = JSON.stringify(polyline);
  const uKey = JSON.stringify(userLocation);

  const send = () => {
    if (ready.current && wv.current) {
      try {
        wv.current.postMessage(
          JSON.stringify({ t: "sync", markers: JSON.parse(mKey), polyline: JSON.parse(pKey), polylineColor, user: userLocation })
        );
      } catch (e) {}
    }
  };

  useEffect(() => { send(); }, [mKey, pKey, uKey]);

  useImperativeHandle(ref, () => ({
    animateTo: (lat: number, lng: number, zoom: number = 15) => {
      try { wv.current?.postMessage(JSON.stringify({ t: "fly", lat, lng, zoom })); } catch (e) {}
    },
    fitToMarkers: (ids?: string[]) => {
      try { wv.current?.postMessage(JSON.stringify({ t: "fit", ids: ids || null })); } catch (e) {}
    },
  }));

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={wv as any}
        source={{ html: HTML }}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        onMessage={(e: any) => {
          let d: any = null;
          try { d = JSON.parse(e.nativeEvent.data); } catch (err) { return; }
          if (!d || !d.t) return;
          if (d.t === "ready") { ready.current = true; send(); return; }
          if (d.t === "click" && cbs.current.onPress) cbs.current.onPress(d.lat, d.lng);
          else if (d.t === "press" && cbs.current.onMarkerPress) cbs.current.onMarkerPress(d.id);
          else if (d.t === "drag" && cbs.current.onMarkerDrag) cbs.current.onMarkerDrag(d.id, d.lat, d.lng);
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, overflow: "hidden" },
});
