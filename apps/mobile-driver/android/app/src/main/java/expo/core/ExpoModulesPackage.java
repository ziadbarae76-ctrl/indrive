package expo.core;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import java.util.List;

/**
 * Shim for RN CLI autolinking, which still expects expo.core.ExpoModulesPackage.
 * Expo SDK 52 provides the class at expo.modules.ExpoModulesPackage, so this
 * adapter keeps the generated PackageList compiling and delegates to it.
 */
public class ExpoModulesPackage implements ReactPackage {
    private final expo.modules.ExpoModulesPackage delegate = new expo.modules.ExpoModulesPackage();

    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
        return delegate.createNativeModules(reactContext);
    }

    @Override
    @SuppressWarnings({"unchecked", "rawtypes"})
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return (List) delegate.createViewManagers(reactContext);
    }
}
