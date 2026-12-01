import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';

export default function NotFound() {
    const router = useRouter();
    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <Text style={styles.title}>Não encontramos esta tela</Text>
            <Text style={styles.text}>Volte ao início para continuar.</Text>
            <TouchableOpacity style={styles.button} accessibilityRole="button"
                              onPress={() => router.replace('/(tabs)/dashboard')}>
                <Text style={styles.buttonText}>Voltar ao início</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F8FAFC' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#1E293B', textAlign: 'center' },
    text: { fontSize: 16, color: '#4B5563', marginTop: 8, marginBottom: 24, textAlign: 'center' },
    button: { minHeight: 48, paddingHorizontal: 24, borderRadius: 12, backgroundColor: '#1D4ED8', justifyContent: 'center' },
    buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});