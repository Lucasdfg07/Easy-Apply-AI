import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { supabase } from '../src/db/supabase';

const SAMPLE_USERS = [
  {
    email: 'john@example.com',
    password: 'TestPassword123',
    display_name: 'John Developer',
  },
  {
    email: 'jane@example.com',
    password: 'TestPassword123',
    display_name: 'Jane Designer',
  },
  {
    email: 'bob@example.com',
    password: 'TestPassword123',
    display_name: 'Bob Manager',
  },
];

const SAMPLE_JOBS = [
  {
    linkedin_job_id: 'job-001',
    title: 'Senior Software Engineer',
    company_name: 'Google',
    location: 'Mountain View, CA',
    salary_min: 150000,
    salary_max: 200000,
    description: 'We are looking for a Senior Software Engineer...',
    employment_type: 'Full-time',
    experience_level: 'Senior',
    has_easy_apply: true,
  },
  {
    linkedin_job_id: 'job-002',
    title: 'Product Manager',
    company_name: 'Facebook',
    location: 'Menlo Park, CA',
    salary_min: 130000,
    salary_max: 180000,
    description: 'Join our Product team...',
    employment_type: 'Full-time',
    experience_level: 'Mid',
    has_easy_apply: true,
  },
  {
    linkedin_job_id: 'job-003',
    title: 'Frontend Developer',
    company_name: 'Amazon',
    location: 'Seattle, WA',
    salary_min: 120000,
    salary_max: 160000,
    description: 'We are hiring Frontend developers...',
    employment_type: 'Full-time',
    experience_level: 'Mid',
    has_easy_apply: true,
  },
  {
    linkedin_job_id: 'job-004',
    title: 'Data Scientist',
    company_name: 'Microsoft',
    location: 'Redmond, WA',
    salary_min: 140000,
    salary_max: 190000,
    description: 'Help us build the future with data...',
    employment_type: 'Full-time',
    experience_level: 'Senior',
    has_easy_apply: true,
  },
  {
    linkedin_job_id: 'job-005',
    title: 'UX Designer',
    company_name: 'Apple',
    location: 'Cupertino, CA',
    salary_min: 110000,
    salary_max: 150000,
    description: 'Design amazing user experiences...',
    employment_type: 'Full-time',
    experience_level: 'Mid',
    has_easy_apply: true,
  },
];

const SAMPLE_PREFERENCES = (userId: string) => ({
  user_id: userId,
  job_titles: ['Software Engineer', 'Developer', 'Engineer'],
  locations: ['San Francisco', 'New York', 'Remote'],
  min_salary: 100000,
  max_salary: 200000,
  experience_level: 'mid',
  employment_type: ['full-time', 'contract'],
  auto_apply_enabled: true,
  auto_apply_frequency: 'daily',
  ai_score_threshold: 70,
});

async function seedDatabase(): Promise<void> {
  try {
    console.log('🌱 Seeding database...\n');

    // Clear existing data (be careful!)
    console.log('Clearing existing test data...');
    // In production, be more selective about what to delete

    // Create users
    console.log('Creating sample users...');
    const userIds: string[] = [];

    for (const userData of SAMPLE_USERS) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      const { data, error } = await supabase
        .from('users')
        .insert({
          email: userData.email,
          password_hash: hashedPassword,
          display_name: userData.display_name,
          email_verified: true, // Auto-verify for testing
        })
        .select('id')
        .single();

      if (error) {
        console.warn(`Skipping user ${userData.email} (might already exist)`);
        continue;
      }

      userIds.push(data.id);
      console.log(`✓ Created user: ${userData.display_name}`);
    }

    // Create jobs
    console.log('\nCreating sample jobs...');
    const jobIds: string[] = [];

    for (const jobData of SAMPLE_JOBS) {
      const { data, error } = await supabase
        .from('jobs')
        .insert({
          ...jobData,
          job_url: `https://linkedin.com/jobs/view/${jobData.linkedin_job_id}`,
          indexed: true,
        })
        .select('id')
        .single();

      if (error) {
        console.warn(`Skipping job ${jobData.title} (might already exist)`);
        continue;
      }

      jobIds.push(data.id);
      console.log(`✓ Created job: ${jobData.title} at ${jobData.company_name}`);
    }

    // Create preferences for each user
    console.log('\nCreating user preferences...');
    for (const userId of userIds) {
      const { error } = await supabase
        .from('preferences')
        .insert(SAMPLE_PREFERENCES(userId));

      if (error) {
        console.warn(`Failed to create preferences for user ${userId}`);
        continue;
      }

      console.log(`✓ Created preferences for user ${userId}`);
    }

    // Create sample applications
    console.log('\nCreating sample applications...');
    if (userIds.length > 0 && jobIds.length > 0) {
      // First user applies to first 3 jobs
      for (let i = 0; i < Math.min(3, jobIds.length); i++) {
        const status = i === 0 ? 'viewed' : i === 1 ? 'message' : 'pending';

        const { error } = await supabase
          .from('applications')
          .insert({
            user_id: userIds[0],
            job_id: jobIds[i],
            status,
            ai_score: 85 - i * 5,
            linkedin_profile_views: status === 'viewed' ? 2 : 0,
            linkedin_message_received: status === 'message',
          });

        if (error) {
          console.warn(`Failed to create application`);
        } else {
          console.log(`✓ Created application: User → Job ${i + 1} (status: ${status})`);
        }
      }
    }

    console.log('\n✅ Database seeding completed!');
    console.log('\nTest credentials:');
    SAMPLE_USERS.forEach(user => {
      console.log(`  Email: ${user.email}, Password: ${user.password}`);
    });
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();
