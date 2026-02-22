import { supabase } from '../db/supabase';
import { Preferences } from '../db/schema';
import { z } from 'zod';

// Validation schema
const PreferencesSchema = z.object({
  job_titles: z.array(z.string()).min(1, 'At least one job title required'),
  locations: z.array(z.string()).optional().default([]),
  min_salary: z.number().optional().nullable(),
  max_salary: z.number().optional().nullable(),
  experience_level: z.enum(['entry', 'mid', 'senior', 'director']).optional(),
  employment_type: z.array(z.string()).optional().default(['full-time']),
  companies_exclude: z.array(z.string()).optional().default([]),
  companies_only: z.array(z.string()).optional().default([]),
  keywords_exclude: z.array(z.string()).optional().default([]),
  auto_apply_enabled: z.boolean().optional().default(false),
  auto_apply_frequency: z.enum(['hourly', 'daily', 'weekly']).optional().default('daily'),
  ai_score_threshold: z.number().min(0).max(100).optional().default(70),
});

export type PreferencesInput = z.infer<typeof PreferencesSchema>;

export class PreferencesService {
  async getPreferences(userId: string): Promise<Preferences | null> {
    const { data, error } = await supabase
      .from('preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No preferences found
        return null;
      }
      throw new Error(`Failed to fetch preferences: ${error.message}`);
    }

    return data;
  }

  async updatePreferences(userId: string, input: PreferencesInput): Promise<Preferences> {
    // Validate input
    const validated = PreferencesSchema.parse(input);

    // Validate salary range
    if (validated.min_salary && validated.max_salary) {
      if (validated.min_salary > validated.max_salary) {
        throw new Error('Minimum salary cannot be greater than maximum salary');
      }
    }

    // Get existing preferences or create new
    const existing = await this.getPreferences(userId);

    if (existing) {
      // Update existing
      const { data, error } = await supabase
        .from('preferences')
        .update(validated)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update preferences: ${error.message}`);
      }

      return data;
    } else {
      // Create new
      const { data, error } = await supabase
        .from('preferences')
        .insert({
          user_id: userId,
          ...validated,
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create preferences: ${error.message}`);
      }

      return data;
    }
  }

  async validatePreferences(input: any): Promise<{ valid: boolean; errors?: Record<string, string[]> }> {
    try {
      PreferencesSchema.parse(input);
      return { valid: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: Record<string, string[]> = {};
        error.errors.forEach(err => {
          const path = err.path.join('.');
          if (!errors[path]) {
            errors[path] = [];
          }
          errors[path].push(err.message);
        });
        return { valid: false, errors };
      }
      throw error;
    }
  }

  async deletePreferences(userId: string): Promise<void> {
    const { error } = await supabase
      .from('preferences')
      .delete()
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete preferences: ${error.message}`);
    }
  }
}

export const preferencesService = new PreferencesService();
