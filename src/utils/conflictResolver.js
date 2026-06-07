/**
 * Résolveur de conflits de synchronisation
 * Gère les conflits entre versions locales et serveur avec différentes stratégies
 */

class ConflictResolver {
  /**
   * Résout un conflit entre une version client et une version serveur
   * @param {Object} clientVersion - Version cliente
   * @param {Object} serverVersion - Version serveur
   * @param {string} strategy - Stratégie de résolution ('client_wins', 'server_wins', 'merge', 'prompt')
   * @returns {Object} Version résolue
   */
  static resolveConflict(clientVersion, serverVersion, strategy = 'client_wins') {
    switch (strategy) {
      case 'client_wins':
        return this.clientWins(clientVersion, serverVersion);
      case 'server_wins':
        return this.serverWins(clientVersion, serverVersion);
      case 'merge':
        return this.mergeVersions(clientVersion, serverVersion);
      case 'prompt':
        // Pour une implémentation UI, retourner les deux versions
        return {
          conflict: true,
          clientVersion,
          serverVersion,
          resolved: false,
        };
      default:
        console.warn(`Unknown conflict resolution strategy: ${strategy}, defaulting to client_wins`);
        return this.clientWins(clientVersion, serverVersion);
    }
  }

  /**
   * Stratégie: le client gagne (écrase la version serveur)
   */
  static clientWins(clientVersion, serverVersion) {
    console.log('Conflict resolved: client wins');
    return {
      ...clientVersion,
      _conflictResolved: true,
      _resolutionStrategy: 'client_wins',
      _originalServerVersion: serverVersion,
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Stratégie: le serveur gagne (ignore la version client)
   */
  static serverWins(clientVersion, serverVersion) {
    console.log('Conflict resolved: server wins');
    return {
      ...serverVersion,
      _conflictResolved: true,
      _resolutionStrategy: 'server_wins',
      _originalClientVersion: clientVersion,
    };
  }

  /**
   * Stratégie: fusion intelligente des deux versions
   */
  static mergeVersions(clientVersion, serverVersion) {
    console.log('Conflict resolved: merging versions');
    
    // Déterminer quelle version est la plus récente
    const clientUpdated = new Date(clientVersion.updatedAt || clientVersion.createdAt);
    const serverUpdated = new Date(serverVersion.updatedAt || serverVersion.createdAt);
    
    // Base: prendre la version la plus récente
    const baseVersion = clientUpdated > serverUpdated ? clientVersion : serverVersion;
    const otherVersion = clientUpdated > serverUpdated ? serverVersion : clientVersion;
    
    // Fusionner les champs
    const merged = { ...baseVersion };
    
    // Pour les champs de texte, garder les deux si différents
    if (clientVersion.title !== serverVersion.title) {
      merged.title = `${clientVersion.title} (fusionné avec: ${serverVersion.title})`;
    }
    
    if (clientVersion.description !== serverVersion.description) {
      merged.description = `${clientVersion.description}\n\n--- Fusionné ---\n${serverVersion.description}`;
    }
    
    // Pour les champs booléens, utiliser OU logique
    if (clientVersion.completed !== serverVersion.completed) {
      merged.completed = clientVersion.completed || serverVersion.completed;
    }
    
    // Marquer comme fusionné
    merged._conflictResolved = true;
    merged._resolutionStrategy = 'merge';
    merged._mergedFrom = {
      client: clientVersion,
      server: serverVersion,
    };
    merged.updatedAt = new Date().toISOString();
    
    return merged;
  }

  /**
   * Détecte les conflits entre deux versions
   * @returns {Object|null} Détails du conflit ou null si pas de conflit
   */
  static detectConflict(clientVersion, serverVersion) {
    if (!clientVersion || !serverVersion) {
      return null;
    }
    
    const clientUpdated = new Date(clientVersion.updatedAt || clientVersion.createdAt);
    const serverUpdated = new Date(serverVersion.updatedAt || serverVersion.createdAt);
    
    // Si les dates sont les mêmes (à la seconde près), pas de conflit
    if (Math.abs(clientUpdated - serverUpdated) < 1000) {
      return null;
    }
    
    // Vérifier les différences de contenu
    const differences = this.findDifferences(clientVersion, serverVersion);
    
    if (differences.length === 0) {
      return null;
    }
    
    return {
      hasConflict: true,
      clientUpdated,
      serverUpdated,
      differences,
      clientVersion,
      serverVersion,
      newerVersion: clientUpdated > serverUpdated ? 'client' : 'server',
    };
  }

  /**
   * Trouve les différences entre deux objets
   */
  static findDifferences(obj1, obj2, path = '') {
    const differences = [];
    
    // Récupérer toutes les clés uniques
    const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);
    
    for (const key of allKeys) {
      const currentPath = path ? `${path}.${key}` : key;
      const val1 = obj1[key];
      const val2 = obj2[key];
      
      // Ignorer les métadonnées de conflit
      if (key.startsWith('_')) {
        continue;
      }
      
      // Les deux valeurs sont identiques
      if (val1 === val2) {
        continue;
      }
      
      // L'une des valeurs est undefined
      if (val1 === undefined || val2 === undefined) {
        differences.push({
          path: currentPath,
          type: 'missing',
          value1: val1,
          value2: val2,
        });
        continue;
      }
      
      // Les deux sont des objets - comparer récursivement
      if (typeof val1 === 'object' && val1 !== null && 
          typeof val2 === 'object' && val2 !== null &&
          !Array.isArray(val1) && !Array.isArray(val2)) {
        differences.push(...this.findDifferences(val1, val2, currentPath));
        continue;
      }
      
      // Différence de valeur simple
      differences.push({
        path: currentPath,
        type: 'value',
        value1: val1,
        value2: val2,
      });
    }
    
    return differences;
  }

  /**
   * Applique une stratégie de résolution par défaut basée sur le type d'entité
   */
  static getDefaultStrategy(entityType) {
    const strategies = {
      task: 'client_wins', // Pour les tâches, le client gagne généralement
      contact: 'merge',    // Pour les contacts, fusionner est souvent mieux
      user: 'server_wins', // Pour les utilisateurs, le serveur fait autorité
    };
    
    return strategies[entityType] || 'client_wins';
  }

  /**
   * Formate un conflit pour l'affichage utilisateur
   */
  static formatConflictForDisplay(conflict) {
    if (!conflict) {
      return null;
    }
    
    const { differences, clientVersion, serverVersion, newerVersion } = conflict;
    
    const summary = {
      title: 'Conflit de synchronisation détecté',
      message: `Il y a ${differences.length} différence(s) entre la version locale et la version serveur.`,
      details: differences.map(diff => ({
        field: diff.path,
        localValue: diff.value1,
        serverValue: diff.value2,
      })),
      newerVersion,
      timestamp: new Date().toLocaleString(),
    };
    
    // Ajouter un résumé spécifique au type
    if (clientVersion.title || serverVersion.title) {
      summary.entityTitle = clientVersion.title || serverVersion.title;
    } else if (clientVersion.name || serverVersion.name) {
      summary.entityTitle = clientVersion.name || serverVersion.name;
    }
    
    return summary;
  }

  /**
   * Résout automatiquement une liste de conflits
   */
  static autoResolveConflicts(conflicts, strategy = 'client_wins') {
    const resolved = [];
    const unresolved = [];
    
    for (const conflict of conflicts) {
      try {
        const resolution = this.resolveConflict(
          conflict.clientVersion,
          conflict.serverVersion,
          strategy
        );
        
        if (resolution.conflict !== false) {
          resolved.push({
            conflict,
            resolution,
            strategy,
          });
        } else {
          unresolved.push(conflict);
        }
      } catch (error) {
        console.error('Failed to auto-resolve conflict:', error);
        unresolved.push(conflict);
      }
    }
    
    return { resolved, unresolved };
  }
}

export default ConflictResolver;