// Mock for AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
}));

// Mock for redux toolkit - using inline mock
jest.mock('@reduxjs/toolkit', () => {
  const originalModule = jest.requireActual('@reduxjs/toolkit');
  return {
    ...originalModule,
    createEntityAdapter: jest.fn().mockImplementation((options = {}) => {
      const adapter = {
        getInitialState: (additionalState = {}) => ({
          ids: [],
          entities: {},
          ...additionalState,
        }),
        getSelectors: (selectState) => {
          const selectRoot = selectState || ((state) => state);
          return {
            selectAll: (state) => {
              const root = selectRoot(state);
              if (!root || !root.entities) return [];
              return Object.values(root.entities);
            },
            selectById: (state, id) => {
              const root = selectRoot(state);
              return (root?.entities || {})[id];
            },
            selectIds: (state) => {
              const root = selectRoot(state);
              return root?.ids || [];
            },
            selectEntities: (state) => {
              const root = selectRoot(state);
              return root?.entities || {};
            },
            selectTotal: (state) => {
              const root = selectRoot(state);
              return (root?.ids || []).length;
            },
          };
        },
        setAll: (state, entities) => {
          state.ids = entities.map(e => e.id);
          state.entities = {};
          entities.forEach(entity => {
            state.entities[entity.id] = entity;
          });
        },
        addOne: (state, entity) => {
          if (!state.ids.includes(entity.id)) {
            state.ids.push(entity.id);
          }
          state.entities[entity.id] = entity;
        },
        updateOne: (state, { id, changes }) => {
          if (state.entities[id]) {
            state.entities[id] = { ...state.entities[id], ...changes };
          }
        },
        removeOne: (state, id) => {
          const index = state.ids.indexOf(id);
          if (index > -1) {
            state.ids.splice(index, 1);
          }
          delete state.entities[id];
        },
        removeMany: (state, ids) => {
          ids.forEach(id => {
            const index = state.ids.indexOf(id);
            if (index > -1) {
              state.ids.splice(index, 1);
            }
            delete state.entities[id];
          });
        },
      };
      return adapter;
    }),
  };
});

// Mock console.error to reduce noise but keep for debugging
global.console.error = jest.fn((...args) => {
  // Allow errors that are expected in tests
  if (args[0] && args[0].includes('AsyncStorageError')) return;
  console.warn('console.error called:', ...args);
});
global.console.warn = jest.fn();