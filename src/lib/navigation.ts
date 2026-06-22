type Screen = 'main' | 'add' | 'edit' | 'search' | 'settings';

interface NavigationState {
  screen: Screen;
  params?: { id?: number };
}

let currentState: NavigationState = { screen: 'main' };
let listeners: Array<() => void> = [];

export function getNavigationState(): NavigationState {
  return currentState;
}

export function subscribe(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

export function navigate(screen: Screen, params?: { id?: number }) {
  currentState = { screen, params };
  [...listeners].forEach((l) => l());
}

export function goBack() {
  currentState = { screen: 'main' };
  [...listeners].forEach((l) => l());
}
