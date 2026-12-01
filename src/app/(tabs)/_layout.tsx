import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TermsModal } from '@/components/TermsModal';

export default function TabLayout() {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
            <TermsModal />
            <Tabs screenOptions={{
                tabBarActiveTintColor: '#2563eb',
                tabBarInactiveTintColor: '#6B7280',
                headerShown: false,
                tabBarStyle: {
                    paddingBottom: 6,
                    paddingTop: 5,
                    height: 68
                },
                tabBarLabel: ({ color, children }) => (
                    <Text maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit
                          style={{ color, fontSize: 11 }}>
                        {children}
                    </Text>
                ),
            }}>
                <Tabs.Screen
                    name="dashboard"
                    options={{
                        title: 'Home',
                        tabBarAccessibilityLabel: 'Home',
                        tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={24} color={color as string} />,
                    }}
                />
                <Tabs.Screen
                    name="municipios"
                    options={{
                        title: 'Municípios',
                        tabBarIcon: ({ color }) => <Ionicons name="map-outline" size={24} color={color as string} />,
                    }}
                />
                <Tabs.Screen
                    name="snippets"
                    options={{
                        title: 'Snippets',
                        tabBarIcon: ({ color }) => <Ionicons name="code-slash-outline" size={24} color={color as string} />,
                    }}
                />
                <Tabs.Screen
                    name="kanban"
                    options={{
                        title: 'Kanban',
                        tabBarIcon: ({ color }) => <Ionicons name="albums-outline" size={24} color={color as string} />,
                    }}
                />
                <Tabs.Screen
                    name="registro"
                    options={{
                        title: 'Registro',
                        tabBarIcon: ({ color }) => <Ionicons name="add-circle-outline" size={24} color={color as string} />,
                    }}
                />
            </Tabs>
        </SafeAreaView>
    );
}