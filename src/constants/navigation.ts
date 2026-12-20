import { Ionicons } from '@expo/vector-icons';

export type TabRouteName = 'home' | 'transactions' | 'budgets' | 'nemo' | 'profile';

export interface TabDefinition {
  name: TabRouteName;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  isCenter?: boolean;
}

export const MAIN_TABS: TabDefinition[] = [
  {
    name: 'home',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    name: 'transactions',
    label: 'Transactions',
    icon: 'swap-horizontal-outline',
    activeIcon: 'swap-horizontal',
  },
  {
    name: 'nemo',
    label: 'Nemo AI',
    icon: 'sparkles-outline',
    activeIcon: 'sparkles',
    isCenter: true,
  },
  {
    name: 'budgets',
    label: 'Budgets',
    icon: 'pie-chart-outline',
    activeIcon: 'pie-chart',
  },
  {
    name: 'profile',
    label: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
  },
];
