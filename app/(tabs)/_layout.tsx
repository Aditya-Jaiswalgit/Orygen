import { CustomBottomNav, NAV_ITEMS } from "@/components/CustomBottomNav";
import { Tabs, usePathname, useRouter } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();

  // Map pathnames to tab IDs
  const getTabIdFromPath = (path: string) => {
    if (path === "/" || path === "/index") return "home";
    if (path === "/meals") return "meals";
    if (path === "/profile") return "profile";
    if (path === "/settings") return "settings";
    return "home";
  };

  const activeTab = getTabIdFromPath(pathname);

  const handleTabPress = (tabId: string) => {
    // Navigate to the corresponding route
    switch (tabId) {
      case "home":
        router.push("/");
        break;
      case "meals":
        router.push("/meals");
        break;
      case "profile":
        router.push("/profile");
        break;
      case "settings":
        router.push("/settings");
        break;
    }
  };

  return (
    <View style={styles.container}>
      {/* Expo Tabs (hidden) - this handles the screen rendering */}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: "none" }, // Hide the default tab bar
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="meals" options={{ title: "Meals" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
        <Tabs.Screen name="settings" options={{ title: "Settings" }} />
      </Tabs>

      {/* Custom Bottom Navigation */}
      <CustomBottomNav
        items={NAV_ITEMS}
        activeTab={activeTab}
        onTabPress={handleTabPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
