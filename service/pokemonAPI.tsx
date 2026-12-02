import {
  AbilityItem,
  EvolutionStage,
  MoveItem,
  PokemonBaseInfo,
  PokemonData,
  StatItem,
} from "../types/pokemon";

export const getPokepediaData = async (): Promise<PokemonData[]> => {
  try {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=151");
    const data = await response.json();

    const pokemonList = await Promise.all(
      data.results.map(async (pokemon: { url: string }) => {
        const res = await fetch(pokemon.url);
        const details: any = await res.json();

        return {
          id: details.id,
          name: details.name,
          imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${details.id}.png`,
          types: details.types.map((t: any) => t.type.name),
        };
      }),
    );

    return pokemonList;
  } catch (error) {
    console.error("Error fetching Pokémon data:", error);
    return [];
  }
};

export const getPokemonAbilities = async (
  id: string,
): Promise<AbilityItem[]> => {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!response.ok) {
      return [];
    }

    const details = await response.json();
    const list: AbilityItem[] = [];

    if (details.abilities) {
      for (let i = 0; i < details.abilities.length; i++) {
        const entry = details.abilities[i];
        list.push({
          name: entry.ability.name.replace(/-/g, " "),
          isHidden: Boolean(entry.is_hidden),
        });
      }
    }

    return list;
  } catch (error) {
    console.error("Error fetching Pokémon abilities:", error);
    return [];
  }
};

export const getPokemonGlobalDescription = async (
  id: string,
): Promise<string> => {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${id}`,
    );
    if (!response.ok) {
      return "No Pokédex description available.";
    }

    const species = await response.json();
    let foundText = "No Pokédex description available.";

    if (species.flavor_text_entries) {
      for (let i = 0; i < species.flavor_text_entries.length; i++) {
        const entry = species.flavor_text_entries[i];
        if (entry.language && entry.language.name === "en") {
          foundText = entry.flavor_text;
          break;
        }
      }
    }

    const cleanedText = foundText
      .replace(/\n/g, " ")
      .replace(/\f/g, " ")
      .replace(/\r/g, " ")
      .trim();

    return cleanedText;
  } catch (error) {
    console.error("Error fetching Pokémon description:", error);
    return "No Pokédex description available.";
  }
};

const formatGenerationName = (rawGen: string): string => {
  if (rawGen === "generation-i") {
    return "Generation I";
  }
  return rawGen.replace(/-/g, " ");
};

export const getPokemonBaseInfo = async (
  id: string,
): Promise<PokemonBaseInfo> => {
  try {
    const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const speciesRes = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${id}`,
    );

    let heightText = "Unknown";
    let weightText = "Unknown";
    let generationText = "Unknown";
    let categoryText = "Unknown";

    if (pokemonRes.ok) {
      const details = await pokemonRes.json();
      if (details.height !== undefined) {
        heightText = `${(details.height / 10).toFixed(1)} m`;
      }
      if (details.weight !== undefined) {
        weightText = `${(details.weight / 10).toFixed(1)} kg`;
      }
    }

    if (speciesRes.ok) {
      const species = await speciesRes.json();

      if (species.generation && species.generation.name) {
        generationText = formatGenerationName(species.generation.name);
      }

      if (species.genera) {
        for (let i = 0; i < species.genera.length; i++) {
          const entry = species.genera[i];
          if (entry.language && entry.language.name === "en") {
            categoryText = `The ${entry.genus.trim()}`;
            break;
          }
        }
      }
    }

    return {
      height: heightText,
      weight: weightText,
      generation: generationText,
      category: categoryText,
    };
  } catch (error) {
    console.error("Error fetching Pokémon base info:", error);
    return {
      height: "Unknown",
      weight: "Unknown",
      generation: "Unknown",
      category: "Unknown",
    };
  }
};

export const getPokemonStats = async (id: string): Promise<StatItem[]> => {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!response.ok) {
      return [];
    }

    const details = await response.json();
    const list: StatItem[] = [];

    if (details.stats) {
      for (let i = 0; i < details.stats.length; i++) {
        const entry = details.stats[i];
        list.push({
          name: entry.stat.name,
          baseStat: Number(entry.base_stat),
        });
      }
    }

    return list;
  } catch (error) {
    console.error("Error fetching Pokémon stats:", error);
    return [];
  }
};

export const getPokemonCryUrl = async (id: string): Promise<string | null> => {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!response.ok) {
      return null;
    }

    const details = await response.json();
    if (details.cries && details.cries.latest) {
      return String(details.cries.latest);
    }
    if (details.cries && details.cries.legacy) {
      return String(details.cries.legacy);
    }

    return null;
  } catch (error) {
    console.error("Error fetching Pokémon cry:", error);
    return null;
  }
};

const formatEvolutionTrigger = (detailsList: any[]): string => {
  if (!detailsList || detailsList.length === 0) {
    return "Base Form";
  }

  const detail = detailsList[0];

  if (detail.min_level) {
    return `Level ${detail.min_level}`;
  }
  if (detail.item && detail.item.name) {
    return `Use ${detail.item.name.replace(/-/g, " ")}`;
  }
  if (detail.trigger && detail.trigger.name === "trade") {
    return "Trade";
  }
  if (detail.min_happiness) {
    return "High Friendship";
  }
  if (detail.trigger && detail.trigger.name) {
    return detail.trigger.name.replace(/-/g, " ");
  }

  return "Evolve";
};

export const getPokemonEvolutionChain = async (
  id: string,
): Promise<EvolutionStage[]> => {
  try {
    const speciesRes = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${id}`,
    );
    if (!speciesRes.ok) {
      return [];
    }

    const species = await speciesRes.json();
    if (!species.evolution_chain || !species.evolution_chain.url) {
      return [];
    }

    const chainRes = await fetch(species.evolution_chain.url);
    if (!chainRes.ok) {
      return [];
    }

    const chainData = await chainRes.json();
    const stages: EvolutionStage[] = [];

    const walkChain = (node: any) => {
      if (!node || !node.species) {
        return;
      }

      const urlParts = node.species.url.split("/").filter(Boolean);
      const speciesId = Number(urlParts[urlParts.length - 1]);

      if (speciesId <= 151) {
        stages.push({
          id: speciesId,
          name: node.species.name,
          imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`,
          triggerText: formatEvolutionTrigger(node.evolution_details),
        });
      }

      if (node.evolves_to && node.evolves_to.length > 0) {
        for (let i = 0; i < node.evolves_to.length; i++) {
          walkChain(node.evolves_to[i]);
        }
      }
    };

    walkChain(chainData.chain);
    return stages;
  } catch (error) {
    console.error("Error fetching Pokémon evolution chain:", error);
    return [];
  }
};

/* [FETCH LEVEL-UP MOVES]
 * Function: Fetches /pokemon/${id}, extracts level-up moves without duplicates, and sorts them by level.
 * Why added: Gives the Move List tab a clean, ordered list of moves instead of raw unsorted TM/egg/tutor entries.
 */
export const getPokemonLevelUpMoves = async (
  id: string,
): Promise<MoveItem[]> => {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!response.ok) {
      return [];
    }

    const details = await response.json();
    const moveList: MoveItem[] = [];

    if (details.moves) {
      for (let i = 0; i < details.moves.length; i++) {
        const moveEntry = details.moves[i];
        const moveName = moveEntry.move.name.replace(/-/g, " ");
        let foundLevel: number | null = null;

        if (moveEntry.version_group_details) {
          for (let j = 0; j < moveEntry.version_group_details.length; j++) {
            const detail = moveEntry.version_group_details[j];
            if (
              detail.move_learn_method &&
              detail.move_learn_method.name === "level-up"
            ) {
              const lvl = Number(detail.level_learned_at);
              if (foundLevel === null || lvl < foundLevel) {
                foundLevel = lvl;
              }
            }
          }
        }

        if (foundLevel !== null) {
          let alreadyExists = false;
          for (let k = 0; k < moveList.length; k++) {
            if (moveList[k].name === moveName) {
              alreadyExists = true;
              break;
            }
          }

          if (!alreadyExists) {
            moveList.push({
              name: moveName,
              level: foundLevel,
            });
          }
        }
      }
    }

    for (let i = 0; i < moveList.length; i++) {
      for (let j = i + 1; j < moveList.length; j++) {
        if (moveList[j].level < moveList[i].level) {
          const temp = moveList[i];
          moveList[i] = moveList[j];
          moveList[j] = temp;
        }
      }
    }

    return moveList;
  } catch (error) {
    console.error("Error fetching Pokémon moves:", error);
    return [];
  }
};
