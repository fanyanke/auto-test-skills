interface MenuItem {
  id: string;
  index: string;
  title: string;
  icon: string;
  children?: MenuItem[];
}

export type { MenuItem };
