import { Href, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
// Collection storage helper and saved item type
import { getCollection, SavedPokemonItem } from "../service/storage";

export default function CollectionScreen() {
  // Saved collection Pokémon list
  const [collection, setCollection] = useState<SavedPokemonItem[]>([]);
  const router = useRouter();

  // Reloads saved collection whenever this screen gains focus
  useFocusEffect(
    useCallback(() => {
      const loadCollection = async () => {
        const saved = await getCollection();
        setCollection(saved);
      };

      loadCollection();
    }, []),
  );

  // Renders a Pokémon card that opens its detail screen when tapped
  const renderPokemonCard = ({ item }: { item: SavedPokemonItem }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() =>
        router.push({
          pathname: `/${item.id}`,
          params: { name: item.name, imageUrl: item.imageUrl },
        } as Href)
      }
    >
      <Text style={styles.cardId}>#{item.id.toString().padStart(3, "0")}</Text>
      <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
      <Text style={styles.cardName}>{item.name}</Text>
    </TouchableOpacity>
  );

  // Empty state shown when no Pokémon are added to the collection yet
  if (collection.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.title}>Collection</Text>
        <Text style={styles.subtitle}>
          Your saved Pokémon collection will appear here. Tap Collection on any
          Pokémon to add it!
        </Text>
      </View>
    );
  }

  // 2-column grid of saved collection Pokémon
  return (
    <View style={styles.container}>
      <FlatList
        data={collection}
        renderItem={renderPokemonCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );
}

// Styles for the collection grid and empty state
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingTop: 16,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#e88903",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#8e8e93",
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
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
  cardId: {
    alignSelf: "flex-end",
    fontSize: 12,
    fontWeight: "bold",
    color: "#333333",
    backgroundColor: "#e2dfdf",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardImage: {
    width: 94,
    height: 94,
    marginVertical: 8,
  },
  cardName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333333",
    marginTop: 4,
    textTransform: "capitalize",
  },
});
