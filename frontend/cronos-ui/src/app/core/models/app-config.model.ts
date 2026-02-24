export interface AppConfigItem {
  key: string;
  value: string;
  description: string | null;
  updatedAt: string;
}

export interface AppConfigRequest {
  value: string;
}
