// Job Search Service - Mock implementation for testing without Puppeteer

interface JobSearchCriteria {
  keywords: string[];
  locations: string[];
  salaryMin?: number;
  salaryMax?: number;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  description: string;
  url: string;
  hasEasyApply: boolean;
  postedDate?: string;
}

export class JobSearchService {
  /**
   * Mock LinkedIn job search
   * Returns simulated Easy Apply jobs
   */
  async searchJobs(criteria: JobSearchCriteria): Promise<Job[]> {
    console.log('[Job Search Mock] Searching for jobs:', criteria);

    // Generate mock jobs
    const mockJobs: Job[] = [
      {
        id: 'job_1',
        title: 'Senior Full Stack Developer',
        company: 'Tech Corp',
        location: criteria.locations?.[0] || 'San Francisco, CA',
        salary: '$120K - $160K',
        description: 'We are looking for an experienced full stack developer to join our team...',
        url: 'https://linkedin.com/jobs/1',
        hasEasyApply: true,
        postedDate: '2 days ago',
      },
      {
        id: 'job_2',
        title: 'Software Engineer - Backend',
        company: 'StartUp Inc',
        location: criteria.locations?.[0] || 'New York, NY',
        salary: '$100K - $140K',
        description: 'Join our backend team and help build scalable systems...',
        url: 'https://linkedin.com/jobs/2',
        hasEasyApply: true,
        postedDate: '1 day ago',
      },
      {
        id: 'job_3',
        title: 'Frontend Developer',
        company: 'Creative Design Studio',
        location: criteria.locations?.[0] || 'Austin, TX',
        salary: '$90K - $120K',
        description: 'Looking for a talented frontend developer...',
        url: 'https://linkedin.com/jobs/3',
        hasEasyApply: true,
        postedDate: '3 days ago',
      },
    ];

    console.log(`[Job Search Mock] Found ${mockJobs.length} mock jobs`);
    return mockJobs;
  }

  /**
   * Get job details - mock implementation
   */
  async getJobDetails(jobId: string): Promise<Job | null> {
    console.log(`[Job Search Mock] Getting details for job: ${jobId}`);
    // Mock details
    return null;
  }

  /**
   * Check if job has Easy Apply - mock implementation
   */
  async hasEasyApply(jobId: string): Promise<boolean> {
    console.log(`[Job Search Mock] Checking Easy Apply for job: ${jobId}`);
    // Mock check - always true for demo
    return true;
  }

  /**
   * Get cached jobs - mock implementation
   */
  async getCachedJobs(userId: string): Promise<Job[]> {
    console.log(`[Job Search Mock] Getting cached jobs for user: ${userId}`);
    // Mock cache - return empty for first time
    return [];
  }
}

export const jobSearchService = new JobSearchService();
