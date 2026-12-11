import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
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
  const [isSettingsModalVisible, setIsSettingsModalVisible] =
    useState<boolean>(false);

  useEffect(() => {
    let isActive = true;
    getSettings().then((loaded) => {
      if (isActive) setSettings(loaded);
    });
    return () => {
      isActive = false;
    };
  }, []);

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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.grayCard}>
        <View style={styles.titleBadge}>
          <Text style={styles.cardHeader}>General</Text>
        </View>

        {/* 1. Settings Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => setIsSettingsModalVisible(true)}
        >
          <View style={styles.buttonContent}>
            <Ionicons
              name="settings-outline"
              size={20}
              color="#333333"
              style={styles.icon}
            />
            <Text style={styles.buttonText}>Settings</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#8e8e93" />
        </TouchableOpacity>

        {/* 2. About Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/about")}
        >
          <View style={styles.buttonContent}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color="#333333"
              style={styles.icon}
            />
            <Text style={styles.buttonText}>About</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#8e8e93" />
        </TouchableOpacity>
      </View>

      {/* SETTINGS MODAL: Enable Auto-Cry & Clear Data */}
      <Modal
        visible={isSettingsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSettingsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <TouchableOpacity
                onPress={() => setIsSettingsModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>

            <View style={styles.button}>
              <View style={styles.buttonContent}>
                <Ionicons
                  name="volume-high-outline"
                  size={20}
                  color="#333333"
                  style={styles.icon}
                />
                <Text style={styles.buttonText}>Enable Auto-Cry</Text>
              </View>
              <Switch
                value={settings.criesEnabled}
                onValueChange={handleToggleCries}
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleClearData}>
              <View style={styles.buttonContent}>
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="#ff3b30"
                  style={styles.icon}
                />
                <Text style={[styles.buttonText, styles.dangerText]}>
                  Clear Saved Data
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  grayCard: {
    backgroundColor: "#f2f2f7",
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
  },
  titleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  cardHeader: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333333",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fefeff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000000",
  },
  dangerText: {
    color: "#ff3b30",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#f2f2f7",
    borderRadius: 16,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
  },
});
