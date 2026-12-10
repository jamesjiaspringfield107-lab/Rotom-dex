import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SavedPokemonItem } from "../../service/storage";
import {
  getTeam,
  getTeamName,
  MAX_TEAM_SLOTS,
  removePokemonFromTeamSlot,
  saveTeamName,
  setPokemonInTeamSlot,
  TeamSlots,
} from "../../service/teamstorage";

export default function TeamScreen() {
  const router = useRouter();

  // Team & UI states
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [team, setTeam] = useState<TeamSlots>(Array(MAX_TEAM_SLOTS).fill(null));
  const [teamName, setTeamName] = useState<string>("My Team");

  // Rename Modal states
  const [isRenameModalVisible, setIsRenameModalVisible] =
    useState<boolean>(false);
  const [draftTeamName, setDraftTeamName] = useState<string>("");

  // Picker Modal states
  const [pickerSlotIndex, setPickerSlotIndex] = useState<number | null>(null);
  const [allPokemon, setAllPokemon] = useState<SavedPokemonItem[]>([]);
  const [isLoadingPokemon, setIsLoadingPokemon] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Reload saved team & team name whenever tab gains focus
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadTeamData = async () => {
        const [savedTeam, savedName] = await Promise.all([
          getTeam(),
          getTeamName(),
        ]);
        if (isActive) {
          setTeam(savedTeam);
          setTeamName(savedName);
        }
      };

      loadTeamData();
      return () => {
        isActive = false;
      };
    }, []),
  );

  // Lazy-load the 151 Pokémon list only when user opens the slot picker
  const openSlotPicker = async (slotIndex: number) => {
    setPickerSlotIndex(slotIndex);
    setSearchQuery("");

    if (allPokemon.length > 0) return;

    try {
      setIsLoadingPokemon(true);
      const response = await fetch(
        "https://pokeapi.co/api/v2/pokemon?limit=151",
      );
      const data = await response.json();

      const mapped: SavedPokemonItem[] = data.results.map(
        (item: { name: string; url: string }, index: number) => {
          const id = index + 1;
          return {
            id,
            name: item.name,
            imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          };
        },
      );
      setAllPokemon(mapped);
    } catch (error) {
      console.error("Failed to load Pokémon for picker:", error);
      Alert.alert("Network Error", "Could not load Pokémon list. Try again.");
    } finally {
      setIsLoadingPokemon(false);
    }
  };

  // Assign selected Pokémon to the chosen slot
  const handleSelectPokemonForSlot = async (pokemon: SavedPokemonItem) => {
    if (pickerSlotIndex === null) return;

    const result = await setPokemonInTeamSlot(pickerSlotIndex, pokemon);
    if (!result.success) {
      if (result.reason === "DUPLICATE") {
        Alert.alert(
          "Already in Party",
          `${pokemon.name.toUpperCase()} is already assigned to another slot.`,
        );
      }
      return;
    }

    setTeam(result.team);
    setPickerSlotIndex(null);
  };

  // Remove Pokémon from a slot
  const handleRemoveSlot = (slotIndex: number, pokemonName: string) => {
    Alert.alert(
      "Remove Pokémon",
      `Remove ${pokemonName.toUpperCase()} from Team ${slotIndex + 1}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const updated = await removePokemonFromTeamSlot(slotIndex);
            setTeam(updated);
          },
        },
      ],
    );
  };

  // Open rename modal
  const handleOpenRename = () => {
    setDraftTeamName(teamName);
    setIsRenameModalVisible(true);
  };

  // Save new team name
  const handleSaveRename = async () => {
    const updatedName = await saveTeamName(draftTeamName);
    setTeamName(updatedName);
    setIsRenameModalVisible(false);
  };

  // Share active team lineup
  const handleShareTeam = async () => {
    const filledMembers = team
      .map((member, idx) =>
        member
          ? `Slot ${idx + 1}: #${String(member.id).padStart(3, "0")} ${member.name.toUpperCase()}`
          : null,
      )
      .filter(Boolean);

    if (filledMembers.length === 0) {
      Alert.alert("Empty Team", "Add at least one Pokémon before sharing!");
      return;
    }

    try {
      await Share.share({
        message: `${teamName} (${filledMembers.length}/6)\n\n${filledMembers.join("\n")}`,
      });
    } catch (error) {
      console.error("Error sharing team:", error);
    }
  };

  // Filtered list for picker modal
  const filteredPokemon = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allPokemon;
    return allPokemon.filter(
      (p) =>
        p.name.toLowerCase().includes(query) || String(p.id).includes(query),
    );
  }, [allPokemon, searchQuery]);

  const filledCount = team.filter(Boolean).length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ========================================== */}
        {/* TOP BUTTONS: Collection & Favorite */}
        {/* ========================================== */}
        <View style={styles.topNavContainer}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => router.push("/collection")}
          >
            <Ionicons name="albums-outline" size={18} color="#333" />
            <Text style={styles.navButtonText}>Collection</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navButton}
            onPress={() => router.push("/favorite")}
          >
            <Ionicons name="heart-outline" size={18} color="#ff3b30" />
            <Text style={styles.navButtonText}>Favorite</Text>
          </TouchableOpacity>
        </View>

        {/* ========================================== */}
        {/* MY TEAM BOX: 6 Slots Grid */}
        {/* ========================================== */}
        <View style={styles.teamContainer}>
          {/* Pressable Header Row */}
          <TouchableOpacity
            style={styles.teamHeader}
            onPress={() => setIsExpanded(!isExpanded)}
            activeOpacity={0.7}
          >
            {/* Title + Pencil + Counter grouped on the left */}
            <View style={styles.headerTitleGroup}>
              <Ionicons name="people-circle-outline" size={24} color="#333" />
              <Text style={styles.teamTitle}>{teamName}</Text>

              <TouchableOpacity
                onPress={handleOpenRename}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <FontAwesome name="pencil-square-o" size={16} color="#ff0000" />
              </TouchableOpacity>

              <Text style={styles.slotCountBadge}>
                {filledCount}/{MAX_TEAM_SLOTS}
              </Text>
            </View>

            {/* Toggle Arrow pushed to the far right */}
            <Ionicons
              name={isExpanded ? "chevron-down" : "chevron-forward"}
              size={22}
              color="#333"
            />
          </TouchableOpacity>

          {/* Conditionally Render Grid Slots */}
          {isExpanded && (
            <View style={styles.gridContainer}>
              {team.map((member, index) => (
                <View key={index} style={styles.slotCard}>
                  <View style={styles.slotHeaderRow}>
                    <Text style={styles.slotLabel}>Team {index + 1}</Text>
                    {member && (
                      <TouchableOpacity
                        onPress={() => handleRemoveSlot(index, member.name)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name="close-circle"
                          size={18}
                          color="#ff3b30"
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  {member ? (
                    <TouchableOpacity
                      style={styles.filledSlot}
                      onPress={() => router.push(`/${member.id}`)}
                    >
                      <Image
                        source={{ uri: member.imageUrl }}
                        style={styles.pokemonSprite}
                      />
                      <Text style={styles.pokemonId}>
                        #{String(member.id).padStart(3, "0")}
                      </Text>
                      <Text style={styles.pokemonName} numberOfLines={1}>
                        {member.name}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.emptySlot}
                      onPress={() => openSlotPicker(index)}
                    >
                      <Ionicons
                        name="add-circle-outline"
                        size={32}
                        color="#8e8e93"
                      />
                      <Text style={styles.addText}>Pick Pokémon</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* ========================================== */}
        {/* ACTION BUTTONS: Quick Fill & Share */}
        {/* ========================================== */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              const firstEmpty = team.findIndex((slot) => slot === null);
              if (firstEmpty === -1) {
                Alert.alert(
                  "Party Full",
                  "All 6 team slots are already filled!",
                );
                return;
              }
              openSlotPicker(firstEmpty);
            }}
          >
            <Ionicons name="add-outline" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Add Pokémon</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.shareButton]}
            onPress={handleShareTeam}
          >
            <Ionicons name="share-social-outline" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Share</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ========================================== */}
      {/* MODAL 1: Rename Team */}
      {/* ========================================== */}
      <Modal
        visible={isRenameModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsRenameModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.renameModalBox}>
            <Text style={styles.modalTitle}>Edit Team Name</Text>
            <TextInput
              style={styles.renameInput}
              value={draftTeamName}
              onChangeText={setDraftTeamName}
              placeholder="Enter team name..."
              maxLength={24}
              autoFocus
            />
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setIsRenameModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalSaveBtn]}
                onPress={handleSaveRename}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 2: Pick Pokémon for Slot */}
      {/* ========================================== */}
      <Modal
        visible={pickerSlotIndex !== null}
        animationType="slide"
        onRequestClose={() => setPickerSlotIndex(null)}
      >
        <View style={styles.pickerContainer}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>
              Select Pokémon for Team {(pickerSlotIndex ?? 0) + 1}
            </Text>
            <TouchableOpacity onPress={() => setPickerSlotIndex(null)}>
              <Ionicons name="close" size={26} color="#333" />
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or #ID..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
          />

          {isLoadingPokemon ? (
            <ActivityIndicator
              size="large"
              color="#ff3b30"
              style={{ marginTop: 40 }}
            />
          ) : (
            <FlatList
              data={filteredPokemon}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => {
                const alreadyInTeam = team.some(
                  (member) => member?.id === item.id,
                );
                return (
                  <TouchableOpacity
                    style={[
                      styles.pickerRow,
                      alreadyInTeam && styles.pickerRowDisabled,
                    ]}
                    disabled={alreadyInTeam}
                    onPress={() => handleSelectPokemonForSlot(item)}
                  >
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.pickerSprite}
                    />
                    <View style={styles.pickerInfo}>
                      <Text style={styles.pickerId}>
                        #{String(item.id).padStart(3, "0")}
                      </Text>
                      <Text style={styles.pickerName}>{item.name}</Text>
                    </View>
                    {alreadyInTeam ? (
                      <Text style={styles.inTeamTag}>In Team</Text>
                    ) : (
                      <Ionicons name="add-circle" size={24} color="#007aff" />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  topNavContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 10,
  },
  navButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f2f2f7",
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    gap: 6,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
  },
  teamContainer: {
    backgroundColor: "#f9f9fb",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#e5e5ea",
  },
  teamHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  teamTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
  },
  slotCountBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8e8e93",
    backgroundColor: "#e5e5ea",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 16,
  },
  slotCard: {
    width: "48%",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    minHeight: 145,
  },
  slotHeaderRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  slotLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#8e8e93",
  },
  emptySlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  filledSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  pokemonSprite: {
    width: 72,
    height: 72,
    resizeMode: "contain",
  },
  pokemonId: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    marginTop: 2,
  },
  pokemonName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333333",
    textTransform: "capitalize",
  },
  addText: {
    fontSize: 12,
    color: "#8e8e93",
    marginTop: 4,
    fontWeight: "500",
  },
  actionButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007aff",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  shareButton: {
    backgroundColor: "#34c759",
  },
  actionButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
  },
  // Rename Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  renameModalBox: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 12,
  },
  renameInput: {
    borderWidth: 1,
    borderColor: "#d1d1d6",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 16,
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  modalCancelBtn: {
    backgroundColor: "#f2f2f7",
  },
  modalSaveBtn: {
    backgroundColor: "#007aff",
  },
  modalCancelText: {
    color: "#333333",
    fontWeight: "600",
  },
  modalSaveText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  // Picker Modal Styles
  pickerContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  pickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
  },
  searchInput: {
    backgroundColor: "#f2f2f7",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 12,
  },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f2f2f7",
  },
  pickerRowDisabled: {
    opacity: 0.45,
  },
  pickerSprite: {
    width: 48,
    height: 48,
    resizeMode: "contain",
    marginRight: 12,
  },
  pickerInfo: {
    flex: 1,
  },
  pickerId: {
    fontSize: 12,
    color: "#8e8e93",
    fontWeight: "600",
  },
  pickerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333333",
    textTransform: "capitalize",
  },
  inTeamTag: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8e8e93",
  },
});
