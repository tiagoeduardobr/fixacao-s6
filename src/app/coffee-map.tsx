import { useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Marker, type Region } from "react-native-maps";

import type { CoffeeShop } from "../types";

const FLORIANOPOLIS_REGION: Region = {
  latitude: -27.5954,
  longitude: -48.548,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

const coffeeShops: CoffeeShop[] = [
  { id: "1", name: "Café do Mercado", neighborhood: "Centro", rating: 4.8, latitude: -27.5978, longitude: -48.5494 },
  { id: "2", name: "Grão da Lagoa", neighborhood: "Lagoa da Conceição", rating: 4.7, latitude: -27.6041, longitude: -48.4624 },
  { id: "3", name: "Ponto do Café", neighborhood: "Trindade", rating: 4.6, latitude: -27.6018, longitude: -48.5198 },
  { id: "4", name: "Café da Ponte", neighborhood: "Estreito", rating: 4.5, latitude: -27.5908, longitude: -48.5708 },
  { id: "5", name: "Manhã no Campeche", neighborhood: "Campeche", rating: 4.9, latitude: -27.6794, longitude: -48.4792 },
];

export default function CoffeeMapScreen() {
  const mapRef = useRef<MapView>(null);
  const [selectedId, setSelectedId] = useState(coffeeShops[0].id);

  function selectCoffeeShop(coffeeShop: CoffeeShop): void {
    setSelectedId(coffeeShop.id);
    mapRef.current?.animateToRegion(
      {
        latitude: coffeeShop.latitude,
        longitude: coffeeShop.longitude,
        latitudeDelta: 0.018,
        longitudeDelta: 0.018,
      },
      500,
    );
  }

  function showEntireCity(): void {
    setSelectedId("");
    mapRef.current?.animateToRegion(FLORIANOPOLIS_REGION, 500);
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        initialRegion={FLORIANOPOLIS_REGION}
        showsUserLocation
        showsMyLocationButton
        style={styles.map}
      >
        {coffeeShops.map((coffeeShop) => (
          <Marker
            key={coffeeShop.id}
            coordinate={{
              latitude: coffeeShop.latitude,
              longitude: coffeeShop.longitude,
            }}
            pinColor={coffeeShop.id === selectedId ? "#2E9E4F" : "#C65D38"}
            title={coffeeShop.name}
            description={coffeeShop.neighborhood}
            onPress={() => selectCoffeeShop(coffeeShop)}
          />
        ))}
      </MapView>

      <View style={styles.bottomPanel}>
        <View style={styles.panelHeader}>
          <View>
            <Text style={styles.title}>Cafeterias em Floripa</Text>
            <Text style={styles.subtitle}>Toque em uma cafeteria para aproximar.</Text>
          </View>

          <Pressable accessibilityRole="button" onPress={showEntireCity} style={styles.cityButton}>
            <Text style={styles.cityButtonText}>VER A CIDADE</Text>
          </Pressable>
        </View>

        <FlatList
          data={coffeeShops}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          keyExtractor={(coffeeShop) => coffeeShop.id}
          renderItem={({ item }) => {
            const isSelected = item.id === selectedId;

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => selectCoffeeShop(item)}
                style={({ pressed }) => [
                  styles.coffeeCard,
                  isSelected && styles.selectedCoffeeCard,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.coffeeName}>{item.name}</Text>
                <Text style={styles.neighborhood}>{item.neighborhood}</Text>
                <Text style={styles.rating}>★ {item.rating.toFixed(1)}</Text>
              </Pressable>
            );
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F1" },
  map: { flex: 1 },
  bottomPanel: { paddingTop: 16, paddingBottom: 20, backgroundColor: "#F4F6F1" },
  panelHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 20, marginBottom: 14 },
  title: { fontSize: 19, fontWeight: "700", color: "#252B2F" },
  subtitle: { marginTop: 3, fontSize: 13, color: "#747B80" },
  cityButton: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, backgroundColor: "#527D2C" },
  cityButtonText: { fontSize: 11, fontWeight: "700", color: "#FFFFFF" },
  listContent: { paddingHorizontal: 20, gap: 12 },
  coffeeCard: { width: 190, padding: 16, borderWidth: 2, borderColor: "#E0E7D8", borderRadius: 14, backgroundColor: "#FFFFFF" },
  selectedCoffeeCard: { borderColor: "#2E9E4F" },
  coffeeName: { fontSize: 16, fontWeight: "700", color: "#252B2F" },
  neighborhood: { marginTop: 5, fontSize: 13, color: "#747B80" },
  rating: { marginTop: 13, fontSize: 14, fontWeight: "700", color: "#527D2C" },
  pressed: { opacity: 0.75 },
});
