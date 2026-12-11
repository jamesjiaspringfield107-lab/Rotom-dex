import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import { Href, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getPokepediaData } from "../../service/pokemonAPI";
import { PokemonData } from "../../types/pokemon";

const rotomErrorImage = require("../../assets/images/Rotom_Error_WIP.jpg");

export default function PokepediaScreen() {
  // ==========================================
  // State Management
  // ==========================================
  const [pokemonList, setPokemonList] = useState<PokemonData[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isListView, setIsListView] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  // ==========================================
  // API & Data Fetching
  // ==========================================
  const loadData = async () => {
    setLoading(true);
    setErrorMessage(null);

    const data = await getPokepediaData();
    if (data.length === 0) {
      setErrorMessage("Failed to load Pokémon. Check your network!");
    } else {
      setPokemonList(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ==========================================
  // Helper Functions & Computed Data
  // ==========================================
  const getTypeColor = (type: string): string => {
    switch (type.toLowerCase()) {
      case "fire":
        return "#ff421d";
      case "water":
        return "#2b9aff";
      case "grass":
        return "#63bc5d";
      case "electric":
        return "#e3d841";
      case "poison":
        return "#9553cd";
      case "bug":
        return "#9fa426";
      case "normal":
        return "#a0a29f";
      case "flying":
        return "#89a2f5";
      case "ground":
        return "#d3b158";
      case "rock":
        return "#b7a058";
      case "ice":
        return "#72d7f4";
      case "dragon":
        return "#7662e7";
      case "psychic":
        return "#ea447e";
      case "fighting":
        return "#9a3d24";
      case "ghost":
        return "#6262b4";
      case "dark":
        return "#4a3c3c";
      case "steel":
        return "#bdbfbf";
      case "fairy":
        return "#f4b1f4";
      default:
        return "#8e8e93ee";
    }
  };

  // ==========================================
  // Search Filtering Logic
  // ==========================================
  const filteredPokemon = pokemonList.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // ==========================================
  // Rendering Individual Pokémon Card / Row
  // ==========================================
  const renderPokemonCard = ({ item }: { item: PokemonData }) => (
    <TouchableOpacity
      style={[styles.card, isListView && styles.listCard]}
      activeOpacity={0.7}
      onPress={() =>
        router.push({
          pathname: `/${item.id}`,
          params: { name: item.name, imageUrl: item.imageUrl },
        } as Href)
      }
    >
      {!isListView && (
        <Text style={styles.cardId}>
          #{item.id.toString().padStart(3, "0")}
        </Text>
      )}

      <Image
        source={{ uri: item.imageUrl }}
        style={[styles.cardImage, isListView && styles.listImage]}
      />

      <View style={isListView ? styles.listBody : styles.gridBody}>
        {isListView && (
          <Text style={[styles.cardId, styles.listId]}>
            #{item.id.toString().padStart(3, "0")}
          </Text>
        )}

        <Text style={[styles.cardName, isListView && styles.listName]}>
          {item.name}
        </Text>

        <View style={[styles.typesContainer, isListView && styles.listTypes]}>
          {item.types?.map((type) => (
            <View
              key={type}
              style={[
                styles.typeBadge,
                { backgroundColor: getTypeColor(type) },
              ]}
            >
              <Text style={styles.typeText}>{type}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  // ==========================================
  // Render UI Components
  // ==========================================
  return (
    <View style={styles.container}>
      {/* Search Bar + View Mode Toggle */}
      <View style={styles.topControls}>
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search a Pokémon..."
            placeholderTextColor="#888888"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              style={styles.ClearButton}
            >
              <FontAwesome6 name="xmark-circle" size={21} color="#888888" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.viewToggleBtn}
          onPress={() => setIsListView((prev) => !prev)}
        >
          <Ionicons
            name={isListView ? "grid-outline" : "list-outline"}
            size={22}
            color="#333333"
          />
        </TouchableOpacity>
      </View>

      {/* Main FlatList Lazy-Loaded Content */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#ff0000"
          style={{ marginTop: 40 }}
        />
      ) : errorMessage ? (
        <View style={styles.errorBox}>
          <Image
            source={rotomErrorImage}
            style={styles.errorImage}
            resizeMode="contain"
          />
          <Text style={styles.errorText}>⚠ {errorMessage}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadData}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          key={isListView ? "list" : "grid"}
          data={filteredPokemon}
          renderItem={renderPokemonCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={isListView ? 1 : 2}
          columnWrapperStyle={isListView ? undefined : styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          refreshing={loading}
          onRefresh={loadData}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {`No Pokemon Found\nMatching "${searchQuery}"`}
                </Text>
              </View>
            ) : undefined
          }
        />
      )}
    </View>
  );
}

// ==========================================
// Stylesheet Definition
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingTop: 20,
  },
  topControls: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#e5e5ea",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  viewToggleBtn: {
    backgroundColor: "#f2f2f7",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333333",
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#f2f2f7",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  listCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 14,
  },
  gridBody: {
    width: "100%",
    alignItems: "center",
  },
  listBody: {
    flex: 1,
    alignItems: "flex-start",
  },
  cardId: {
    alignSelf: "flex-start",
    fontSize: 12,
    fontWeight: "bold",
    color: "#333333",
    backgroundColor: "#e2dfdf",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  listId: {
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  cardImage: {
    width: 94,
    height: 94,
    marginVertical: 8,
  },
  listImage: {
    width: 68,
    height: 68,
    marginVertical: 0,
  },
  cardName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333333",
    marginTop: 4,
    textTransform: "capitalize",
  },
  listName: {
    marginTop: 0,
    fontSize: 17,
  },
  typesContainer: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  listTypes: {
    justifyContent: "flex-start",
    marginTop: 6,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  typeText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "capitalize",
  },
  errorBox: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#d9534f",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#333333",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  errorImage: {
    width: 220,
    height: 180,
    marginBottom: 12,
  },
  ClearButton: {
    paddingRight: 10,
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: "#8e8e93",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
