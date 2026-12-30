import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Modal, Pressable, StyleSheet, View } from 'react-native';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { Camera, useCameraDevice, useCameraPermission, usePhotoOutput } from 'react-native-vision-camera';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeProvider';

type CameraCaptureModalProps = {
  visible: boolean;
  onClose: () => void;
  onCaptured: (photoUri: string) => void;
  filePrefix: string;
};

export function CameraCaptureModal({
  visible,
  onClose,
  onCaptured,
  filePrefix,
}: CameraCaptureModalProps) {
  const { colors } = useTheme();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const photoOutput = usePhotoOutput({ qualityPrioritization: 'quality' });
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    if (!visible || hasPermission || !canRequestPermission) return;
    requestPermission().catch((error: unknown) => {
      Alert.alert(
        'Caméra indisponible',
        error instanceof Error ? error.message : 'Impossible de demander l’autorisation caméra.',
      );
    });
  }, [canRequestPermission, hasPermission, requestPermission, visible]);

  const capture = async () => {
    if (!device || !hasPermission || capturing) return;
    setCapturing(true);
    try {
      const photo = await photoOutput.capturePhotoToFile({ flashMode: 'auto' }, {});
      const destination = `${RNFS.DocumentDirectoryPath}/${filePrefix}-${Date.now()}.jpg`;
      await RNFS.copyFile(photo.filePath, destination);
      onCaptured(`file://${destination}`);
    } catch (error: unknown) {
      Alert.alert(
        'Photo non enregistrée',
        error instanceof Error ? error.message : 'La caméra n’a pas pu enregistrer la photo.',
      );
    } finally {
      setCapturing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.page, { backgroundColor: colors.background }]}>
        {!hasPermission ? (
          <View style={styles.permission}>
            <AppText style={styles.title}>Autorisation caméra requise</AppText>
            <AppText tone="muted">Autorisez la caméra pour prendre une photo, ou choisissez une image dans la galerie.</AppText>
            {canRequestPermission ? (
              <AppButton
                title="Autoriser la caméra"
                onPress={() => { requestPermission().catch((error: unknown) => Alert.alert('Caméra indisponible', error instanceof Error ? error.message : undefined)); }}
                style={styles.button}
              />
            ) : (
              <AppButton
                title="Ouvrir les réglages"
                onPress={() => { Linking.openSettings().catch((error: unknown) => Alert.alert('Réglages indisponibles', error instanceof Error ? error.message : undefined)); }}
                style={styles.button}
              />
            )}
            <Pressable onPress={onClose}><AppText style={styles.cancel}>Annuler</AppText></Pressable>
          </View>
        ) : !device ? (
          <View style={styles.permission}>
            <AppText style={styles.title}>Caméra indisponible</AppText>
            <AppText tone="muted">Aucune caméra arrière n’a été détectée sur cet appareil.</AppText>
            <AppButton title="Fermer" onPress={onClose} style={styles.button} />
          </View>
        ) : (
          <>
            <Camera
              device={device}
              isActive={visible && hasPermission}
              outputs={[photoOutput]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.controls}>
              {capturing ? (
                <ActivityIndicator size="large" color="#ffffff" />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Prendre une photo"
                  onPress={() => { capture(); }}
                  style={styles.shutter}>
                  <View style={styles.shutterInner} />
                </Pressable>
              )}
              <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancelButton}>
                <AppText style={styles.cancel}>Annuler</AppText>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  permission: { alignItems: 'center', flex: 1, gap: 12, justifyContent: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  button: { marginTop: 8, minWidth: 200 },
  controls: { alignItems: 'center', bottom: 40, left: 0, position: 'absolute', right: 0 },
  shutter: { alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 40, height: 76, justifyContent: 'center', width: 76 },
  shutterInner: { backgroundColor: '#55764c', borderRadius: 30, height: 56, width: 56 },
  cancelButton: { backgroundColor: '#182019cc', borderRadius: 12, marginTop: 16, paddingHorizontal: 18, paddingVertical: 10 },
  cancel: { color: '#ffffff', fontWeight: '700' },
});
