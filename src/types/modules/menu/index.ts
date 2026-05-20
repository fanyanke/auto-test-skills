interface MenuItem {
  id: string;
  index: string;
  title: string;
  icon: string;
  name?: string;
  children?: MenuItem[];
  roles?: string[];
}

export type { MenuItem };
