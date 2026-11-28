import { CameraView, type CameraType, useCameraPermissions } from "expo-camera";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function SelfieCameraScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("front");
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isTakingPicture, setIsTakingPicture] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);
  const [recentPhotos, setRecentPhotos] = useState<string[]>([]);

  function switchCamera(): void {
    setFacing((currentFacing) => (currentFacing === "front" ? "back" : "front"));
  }

  async function takePicture(): Promise<void> {
    if (!cameraRef.current || !isCameraReady || isTakingPicture) {
      return;
    }

    setIsTakingPicture(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });

      if (!photo) {
        return;
      }

      setCurrentPhoto(photo.uri);
      setRecentPhotos((photos) => [photo.uri, ...photos].slice(0, 3));
    } catch {
      Alert.alert("Não foi possível tirar a foto", "Tente novamente em alguns instantes.");
    } finally {
      setIsTakingPicture(false);
    }
  }

  if (!permission) {
    return (
      <View style={styles.feedbackScreen}>
        <ActivityIndicator size="large" color="#527D2C" />
        <Text style={styles.feedbackText}>Verificando a permissão da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.feedbackScreen}>
        <Text style={styles.permissionTitle}>Câmera desativada</Text>
        <Text style={styles.feedbackText}>Precisamos da câmera para você registrar sua selfie.</Text>
        <Pressable accessibilityRole="button" onPress={requestPermission} style={styles.permissionButton}>
          <Text style={styles.permissionButtonText}>LIBERAR CÂMERA</Text>
        </Pressable>
      </View>
    );
  }

  if (currentPhoto) {
    return (
      <View style={styles.previewScreen}>
        <Image source={{ uri: currentPhoto }} style={styles.previewImage} />
        <Text style={styles.previewTitle}>Selfie registrada!</Text>
        <Pressable accessibilityRole="button" onPress={() => setCurrentPhoto(null)} style={styles.retakeButton}>
          <Text style={styles.retakeButtonText}>TIRAR OUTRA</Text>
        </Pressable>
        <PhotoStrip photos={recentPhotos} />
      </View>
    );
  }

  return (
    <View style={styles.cameraScreen}>
      <CameraView
        ref={cameraRef}
        facing={facing}
        mirror={facing === "front"}
        onCameraReady={() => setIsCameraReady(true)}
        style={styles.camera}
      />

      <View style={styles.controls}>
        <Pressable accessibilityRole="button" accessibilityLabel="Alternar câmera" onPress={switchCamera} style={styles.switchButton}>
          <Text style={styles.switchButtonText}>↻</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tirar foto"
          disabled={!isCameraReady || isTakingPicture}
          onPress={takePicture}
          style={({ pressed }) => [styles.shutter, (!isCameraReady || isTakingPicture) && styles.disabled, pressed && styles.pressed]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
        <View style={styles.spacer} />
      </View>
    </View>
  );
}

function PhotoStrip({ photos }: { photos: string[] }) {
  if (photos.length === 0) {
    return null;
  }

  return (
    <View style={styles.photoStrip}>
      <Text style={styles.photoStripTitle}>ÚLTIMAS FOTOS</Text>
      <FlatList
        data={photos}
        horizontal
        keyExtractor={(uri) => uri}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.thumbnails}
        renderItem={({ item }) => <Image source={{ uri: item }} style={styles.thumbnail} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  feedbackScreen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 28, backgroundColor: "#F4F6F1" },
  feedbackText: { maxWidth: 300, fontSize: 16, lineHeight: 23, textAlign: "center", color: "#747B80" },
  permissionTitle: { fontSize: 25, fontWeight: "700", color: "#252B2F" },
  permissionButton: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 15, borderRadius: 10, backgroundColor: "#527D2C" },
  permissionButtonText: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
  cameraScreen: { flex: 1, backgroundColor: "#000000" },
  camera: { flex: 1 },
  controls: { position: "absolute", right: 0, bottom: 34, left: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 34 },
  switchButton: { width: 54, height: 54, alignItems: "center", justifyContent: "center", borderRadius: 27, backgroundColor: "rgba(0, 0, 0, 0.55)" },
  switchButtonText: { fontSize: 32, color: "#FFFFFF" },
  shutter: { width: 76, height: 76, alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: "#FFFFFF", borderRadius: 38 },
  shutterInner: { width: 62, height: 62, borderRadius: 31, backgroundColor: "#FFFFFF" },
  spacer: { width: 54 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.72 },
  previewScreen: { flex: 1, alignItems: "center", padding: 20, backgroundColor: "#F4F6F1" },
  previewImage: { width: "100%", flex: 1, borderWidth: 4, borderColor: "#2E9E4F", borderRadius: 16, resizeMode: "contain", backgroundColor: "#1E1E1E" },
  previewTitle: { marginTop: 18, fontSize: 21, fontWeight: "700", color: "#252B2F" },
  retakeButton: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 10, backgroundColor: "#527D2C" },
  retakeButtonText: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
  photoStrip: { width: "100%", marginTop: 20 },
  photoStripTitle: { marginBottom: 9, fontSize: 12, fontWeight: "700", letterSpacing: 1, color: "#527D2C" },
  thumbnails: { gap: 10 },
  thumbnail: { width: 62, height: 62, borderRadius: 8, backgroundColor: "#DDE3D7" },
});
