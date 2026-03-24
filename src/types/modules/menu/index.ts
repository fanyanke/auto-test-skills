interface MenuItem {
  id: string;
  index: string;
  title: string;
  icon: string;
  name?: string;
  children?: MenuItem[];
}

export type { MenuItem };
