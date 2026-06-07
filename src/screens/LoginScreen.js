import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { Card, Input, Button } from '../components';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  
  const { login, register, loading, error, clearError } = useAuth();

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (isRegistering && !name) {
      Alert.alert('Erreur', 'Veuillez entrer votre nom');
      return;
    }

    try {
      if (isRegistering) {
        await register({ email, password, name });
        Alert.alert('Succès', 'Compte créé avec succès !');
      } else {
        await login({ email, password });
        Alert.alert('Succès', 'Connexion réussie !');
      }
      
      // Navigation sera gérée par le changement d'état d'authentification
    } catch (err) {
      Alert.alert('Erreur', err || 'Une erreur est survenue');
    }
  };

  React.useEffect(() => {
    if (error) {
      Alert.alert('Erreur', error);
      clearError();
    }
  }, [error, clearError]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Mjoulia</Text>
          <Text style={styles.subtitle}>
            {isRegistering ? 'Créer un compte' : 'Connectez-vous à votre compte'}
          </Text>
        </View>

        <Card style={styles.card}>
          {isRegistering && (
            <Input
              label="Nom complet"
              value={name}
              onChangeText={setName}
              placeholder="Entrez votre nom"
              autoCapitalize="words"
            />
          )}

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="entrez@votre.email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Input
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            placeholder="Entrez votre mot de passe"
            secureTextEntry
            autoComplete="password"
          />

          <Button
            title={isRegistering ? 'Créer un compte' : 'Se connecter'}
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
          />

          <TouchableOpacity
            onPress={() => setIsRegistering(!isRegistering)}
            style={styles.toggleButton}
          >
            <Text style={styles.toggleText}>
              {isRegistering
                ? 'Déjà un compte ? Connectez-vous'
                : 'Pas encore de compte ? Créez-en un'}
            </Text>
          </TouchableOpacity>

          <View style={styles.demoSection}>
            <Text style={styles.demoTitle}>Démo rapide</Text>
            <Text style={styles.demoText}>
              Utilisez ces identifiants pour tester :
            </Text>
            <Text style={styles.demoCredentials}>
              Email: demo@mjoulia.com{'\n'}
              Mot de passe: demo123
            </Text>
          </View>
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            En vous connectant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  card: {
    marginBottom: 20,
  },
  submitButton: {
    marginTop: 20,
  },
  toggleButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  toggleText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  demoSection: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1e7ff',
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0056b3',
    marginBottom: 8,
  },
  demoText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  demoCredentials: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#666',
    lineHeight: 18,
  },
  footer: {
    marginTop: 20,
    paddingHorizontal: 10,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default LoginScreen;