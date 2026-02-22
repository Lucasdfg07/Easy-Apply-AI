import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface JobScoringInput {
  jobTitle: string;
  jobDescription: string;
  company: string;
  location: string;
  userPreferences: {
    jobTitles: string[];
    locations: string[];
    minSalary?: number;
    experienceLevel?: string;
  };
  userResume: string;
}

interface ScoringResult {
  score: number;
  reason: string;
  keyMatches: string[];
  concerns: string[];
}

export class AIScoringService {
  private scoreCache = new Map<string, ScoringResult>();

  async scoreJob(input: JobScoringInput): Promise<ScoringResult> {
    // Check cache
    const cacheKey = `${input.jobTitle}_${input.company}`;
    if (this.scoreCache.has(cacheKey)) {
      return this.scoreCache.get(cacheKey)!;
    }

    try {
      const prompt = this.buildPrompt(input);

      const message = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 500,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

      const result = this.parseResponse(responseText);

      // Cache result
      this.scoreCache.set(cacheKey, result);

      return result;
    } catch (error) {
      console.error('AI Scoring error:', error);
      // Return default score on error
      return {
        score: 50,
        reason: 'Could not score this job',
        keyMatches: [],
        concerns: [],
      };
    }
  }

  async batchScoreJobs(inputs: JobScoringInput[]): Promise<ScoringResult[]> {
    const results: ScoringResult[] = [];

    for (const input of inputs) {
      const result = await this.scoreJob(input);
      results.push(result);
    }

    return results;
  }

  private buildPrompt(input: JobScoringInput): string {
    return `You are a job matching AI. Score this job match from 0-100 based on the user's profile.

JOB:
- Title: ${input.jobTitle}
- Company: ${input.company}
- Location: ${input.location}
- Description: ${input.jobDescription.slice(0, 500)}

USER PREFERENCES:
- Desired Titles: ${input.userPreferences.jobTitles.join(', ')}
- Locations: ${input.userPreferences.locations.join(', ')}
- Min Salary: $${input.userPreferences.minSalary || 'N/A'}
- Experience: ${input.userPreferences.experienceLevel || 'Any'}

USER RESUME (excerpt):
${input.userResume.slice(0, 500)}

Respond in JSON format:
{
  "score": <0-100>,
  "reason": "<brief explanation>",
  "keyMatches": ["<match1>", "<match2>"],
  "concerns": ["<concern1>"]
}`;
  }

  private parseResponse(responseText: string): ScoringResult {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      return {
        score: Math.max(0, Math.min(100, parseInt(parsed.score) || 50)),
        reason: parsed.reason || 'No reason provided',
        keyMatches: Array.isArray(parsed.keyMatches) ? parsed.keyMatches : [],
        concerns: Array.isArray(parsed.concerns) ? parsed.concerns : [],
      };
    } catch (error) {
      console.error('Response parse error:', error);
      return {
        score: 50,
        reason: 'Could not parse AI response',
        keyMatches: [],
        concerns: [],
      };
    }
  }

  clearCache(): void {
    this.scoreCache.clear();
  }
}

export const aiScoringService = new AIScoringService();
