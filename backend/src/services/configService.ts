import { db } from '../lib/db.js';

export interface ConfigItem {
  key: string;
  value: string;
  metadata?: Record<string, unknown>;
}

export async function getStates(): Promise<ConfigItem[]> {
  const result = await db.query<{ config_key: string; config_value: string; metadata: unknown }>(
    `SELECT config_key, config_value, metadata
     FROM site_configuration
     WHERE config_type = 'state' AND is_active = TRUE
     ORDER BY display_order, config_key`
  );
  return result.rows.map((r) => ({
    key: r.config_key,
    value: r.config_value,
    metadata: r.metadata as Record<string, unknown> | undefined,
  }));
}

export async function getDiscoms(parentState?: string): Promise<ConfigItem[]> {
  const result = parentState
    ? await db.query<{ config_key: string; config_value: string; metadata: unknown }>(
        `SELECT config_key, config_value, metadata
         FROM site_configuration
         WHERE config_type = 'discom' AND parent_key = $1 AND is_active = TRUE
         ORDER BY display_order, config_key`,
        [parentState]
      )
    : await db.query<{ config_key: string; config_value: string; metadata: unknown }>(
        `SELECT config_key, config_value, metadata
         FROM site_configuration
         WHERE config_type = 'discom' AND is_active = TRUE
         ORDER BY parent_key, display_order, config_key`
      );
  return result.rows.map((r) => ({
    key: r.config_key,
    value: r.config_value,
    metadata: r.metadata as Record<string, unknown> | undefined,
  }));
}

export async function getConfigByType(type: 'state' | 'discom'): Promise<ConfigItem[]> {
  if (type === 'state') return getStates();
  return getDiscoms();
}
