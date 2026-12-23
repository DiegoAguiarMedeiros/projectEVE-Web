export type ProfileAvatarCategory =
  | "humans_3d"
  | "humans_cartoon"
  | "animals_3d"
  | "animals_cartoon";

export interface ProfileAvatarOption {
  id: string;
  src: string;
  category: ProfileAvatarCategory;
}

export interface ProfileAvatarGroup {
  key: ProfileAvatarCategory;
  labelKey: string;
  icon: string;
  items: ProfileAvatarOption[];
}

function buildRange(
  start: number,
  end: number,
  category: ProfileAvatarCategory
): ProfileAvatarOption[] {
  const list: ProfileAvatarOption[] = [];
  for (let i = start; i <= end; i += 1) {
    const num = String(i).padStart(2, "0");
    const id = `avatar-${num}`;
    list.push({
      id,
      src: `/assets/images/profile-avatars/${id}.webp`,
      category,
    });
  }
  return list;
}

export const PROFILE_AVATAR_GROUPS: ProfileAvatarGroup[] = [
  {
    key: "humans_3d",
    labelKey: "profile.avatar.groups.humans_3d",
    icon: "solar:user-rounded-bold-duotone",
    items: buildRange(1, 8, "humans_3d"),
  },
  {
    key: "humans_cartoon",
    labelKey: "profile.avatar.groups.humans_cartoon",
    icon: "solar:smile-circle-bold-duotone",
    items: buildRange(9, 16, "humans_cartoon"),
  },
  {
    key: "animals_3d",
    labelKey: "profile.avatar.groups.animals_3d",
    icon: "solar:cat-bold-duotone",
    items: buildRange(17, 24, "animals_3d"),
  },
  {
    key: "animals_cartoon",
    labelKey: "profile.avatar.groups.animals_cartoon",
    icon: "solar:star-smile-bold-duotone",
    items: buildRange(25, 32, "animals_cartoon"),
  },
];

export const PROFILE_AVATARS: ProfileAvatarOption[] = PROFILE_AVATAR_GROUPS.flatMap(
  (group) => group.items
);

const AVATAR_MAP = new Map(PROFILE_AVATARS.map((item) => [item.id, item.src]));

export function getProfileAvatarSrc(avatar?: string | null): string | undefined {
  if (!avatar) return undefined;
  return AVATAR_MAP.get(avatar);
}
