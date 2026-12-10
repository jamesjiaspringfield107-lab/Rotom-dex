import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  AppSettings,
  clearAllSavedData,
  getSettings,
  saveSettings,
} from "../../service/settingsStorage";

export default function MoreScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings>({
    theme: "light",
    criesEnabled: true,
  });

  useEffect(() => {
    let isActive = true;
    getSettings().then((loaded) => {
      if (isActive) setSettings(loaded);
    });
    return () => {
      isActive = false;
    };
  }, []);

  const handleToggleTheme = async (isDark: boolean) => {
    const nextTheme = isDark ? "dark" : "light";
    const updated = await saveSettings({ theme: nextTheme });
    setSettings(updated);
  };

  const handleToggleCries = async (enabled: boolean) => {
    const updated = await saveSettings({ criesEnabled: enabled });
    setSettings(updated);
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear Saved Data",
      "This will remove all saved Favorites, Collection Pokémon, and your 6-slot Team. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearAllSavedData();
            Alert.alert("Cleared", "Your saved Pokémon data has been reset.");
          },
        },
      ],
    );
  };

  const isDark = settings.theme === "dark";

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* ========================================== */}
      {/* GENERAL CARD                               */}
      {/* ========================================== */}
      <View style={[styles.card, isDark && styles.cardDark]}>
        <View style={styles.titleBadge}>
          <Text style={[styles.cardHeader, isDark && styles.textDark]}>
            General
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.rowButton, isDark && styles.rowButtonDark]}
          onPress={() => router.push("/about")}
        >
          <View style={styles.rowLeft}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={isDark ? "#f2f2f7" : "#333333"}
              style={styles.icon}
            />
            <Text style={[styles.rowText, isDark && styles.textDark]}>
              About
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={isDark ? "#a1a1aa" : "#8e8e93"}
          />
        </TouchableOpacity>
      </View>

      {/* ========================================== */}
      {/* PREFERENCES & DATA CARD                    */}
      {/* ========================================== */}
      <View style={[styles.card, isDark && styles.cardDark]}>
        <View style={styles.titleBadge}>
          <Text style={[styles.cardHeader, isDark && styles.textDark]}>
            Preferences & Data
          </Text>
        </View>

        {/* Theme Switch */}
        <View style={[styles.rowButton, isDark && styles.rowButtonDark]}>
          <View style={styles.rowLeft}>
            <Ionicons
              name={isDark ? "moon-outline" : "sunny-outline"}
              size={20}
              color={isDark ? "#f2f2f7" : "#333333"}
              style={styles.icon}
            />
            <Text style={[styles.rowText, isDark && styles.textDark]}>
              Dark Mode
            </Text>
          </View>
          <Switch value={isDark} onValueChange={handleToggleTheme} />
        </View>

        {/* Audio / Cries Switch */}
        <View style={[styles.rowButton, isDark && styles.rowButtonDark]}>
          <View style={styles.rowLeft}>
            <Ionicons
              name="volume-high-outline"
              size={20}
              color={isDark ? "#f2f2f7" : "#333333"}
              style={styles.icon}
            />
            <Text style={[styles.rowText, isDark && styles.textDark]}>
              Pokémon Cries
            </Text>
          </View>
          <Switch
            value={settings.criesEnabled}
            onValueChange={handleToggleCries}
          />
        </View>

        {/* Clear Saved Data */}
        <TouchableOpacity
          style={[styles.rowButton, isDark && styles.rowButtonDark]}
          onPress={handleClearData}
        >
          <View style={styles.rowLeft}>
            <Ionicons
              name="trash-outline"
              size={20}
              color="#ff3b30"
              style={styles.icon}
            />
            <Text style={[styles.rowText, styles.dangerText]}>
              Clear Saved Data
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  containerDark: {
    backgroundColor: "#121214",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: "#f2f2f7",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  cardDark: {
    backgroundColor: "#1e1e22",
  },
  titleBadge: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 10,
  },
  cardHeader: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
  },
  rowButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fefeff",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  rowButtonDark: {
    backgroundColor: "#2a2a30",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: 10,
  },
  rowText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#000000",
  },
  textDark: {
    color: "#f4f4f5",
  },
  dangerText: {
    color: "#ff3b30",
    fontWeight: "600",
  },
});
