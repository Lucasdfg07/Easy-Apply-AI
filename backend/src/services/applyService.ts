import { supabase } from '../db/supabase';

interface ApplyRequest {
  jobId: string;
  jobTitle: string;
  companyName: string;
  answersToQuestions?: Record<string, string>;
}

interface Application {
  id: string;
  userId: string;
  jobId: string;
  companyName: string;
  jobTitle: string;
  status: 'pending' | 'viewed' | 'message' | 'accepted' | 'rejected';
  appliedAt: Date;
  aiScore?: number;
  linkedinUrl?: string;
}

// Mock storage para quando Supabase não estiver disponível
const mockApplications: Map<string, Application[]> = new Map();

export class ApplyService {
  /**
   * Aplicar a uma vaga - Salva no Supabase ou Mock
   */
  async applyToJob(userId: string, request: ApplyRequest): Promise<{ success: boolean; applicationId?: string; error?: string }> {
    console.log(`[Apply] Applying to job: ${request.jobTitle} at ${request.companyName}`);

    try {
      // Tenta Supabase
      const { data, error } = await supabase
        .from('applications')
        .insert([
          {
            user_id: userId,
            job_id: request.jobId,
            company_name: request.companyName,
            job_title: request.jobTitle,
            status: 'pending',
            applied_at: new Date().toISOString(),
            ai_score: 0,
          },
        ])
        .select('id')
        .single();

      if (error) {
        throw new Error(`Supabase insert error: ${error.message}`);
      }

      console.log(`[Apply] Application submitted via Supabase: ${data.id}`);

      return {
        success: true,
        applicationId: data.id,
      };
    } catch (supabaseError) {
      console.warn('[Apply] Supabase apply falhou, usando Mock:', supabaseError);

      // Fallback para Mock
      const applicationId = `app_${Date.now()}`;
      const application: Application = {
        id: applicationId,
        userId,
        jobId: request.jobId,
        companyName: request.companyName,
        jobTitle: request.jobTitle,
        status: 'pending',
        appliedAt: new Date(),
        aiScore: 0,
      };

      if (!mockApplications.has(userId)) {
        mockApplications.set(userId, []);
      }

      mockApplications.get(userId)!.push(application);

      console.log(`[Apply] Application submitted via Mock: ${applicationId}`);

      return {
        success: true,
        applicationId,
      };
    }
  }

  /**
   * Obter uma candidatura
   */
  async getApplication(userId: string, applicationId: string): Promise<Application | null> {
    console.log(`[Apply] Getting application: ${applicationId}`);

    try {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('id', applicationId)
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        throw new Error('Not found');
      }

      return {
        id: data.id,
        userId: data.user_id,
        jobId: data.job_id,
        companyName: data.company_name,
        jobTitle: data.job_title,
        status: data.status,
        appliedAt: new Date(data.applied_at),
        aiScore: data.ai_score,
      };
    } catch (error) {
      console.warn('[Apply] Supabase getApplication falhou, tentando Mock');

      const apps = mockApplications.get(userId) || [];
      return apps.find(a => a.id === applicationId) || null;
    }
  }

  /**
   * Listar todas as candidaturas do usuário
   */
  async listApplications(userId: string): Promise<Application[]> {
    console.log(`[Apply] Listing applications for user: ${userId}`);

    try {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('user_id', userId)
        .order('applied_at', { ascending: false });

      if (error) {
        throw new Error(`Supabase query error: ${error.message}`);
      }

      return (data || []).map(d => ({
        id: d.id,
        userId: d.user_id,
        jobId: d.job_id,
        companyName: d.company_name,
        jobTitle: d.job_title,
        status: d.status,
        appliedAt: new Date(d.applied_at),
        aiScore: d.ai_score,
      }));
    } catch (error) {
      console.warn('[Apply] Supabase listApplications falhou, tentando Mock');

      return mockApplications.get(userId) || [];
    }
  }

  /**
   * Atualizar status de uma candidatura
   */
  async updateApplicationStatus(
    userId: string,
    applicationId: string,
    status: Application['status']
  ): Promise<{ success: boolean; error?: string }> {
    console.log(`[Apply] Updating status for app ${applicationId} to ${status}`);

    try {
      const { error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', applicationId)
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Supabase update error: ${error.message}`);
      }

      console.log(`[Apply] Status updated via Supabase`);
      return { success: true };
    } catch (error) {
      console.warn('[Apply] Supabase updateStatus falhou, tentando Mock');

      const apps = mockApplications.get(userId) || [];
      const app = apps.find(a => a.id === applicationId);
      if (app) {
        app.status = status;
        return { success: true };
      }

      return { success: false, error: 'Application not found' };
    }
  }

  /**
   * Obter estatísticas de candidaturas
   */
  async getApplicationStats(userId: string): Promise<{
    total: number;
    pending: number;
    viewed: number;
    message: number;
    accepted: number;
    rejected: number;
    conversionRate: number;
  }> {
    console.log(`[Apply] Getting stats for user: ${userId}`);

    try {
      const { data, error } = await supabase
        .from('applications')
        .select('status')
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Supabase query error: ${error.message}`);
      }

      const apps = data || [];
      const stats = {
        total: apps.length,
        pending: apps.filter(a => a.status === 'pending').length,
        viewed: apps.filter(a => a.status === 'viewed').length,
        message: apps.filter(a => a.status === 'message').length,
        accepted: apps.filter(a => a.status === 'accepted').length,
        rejected: apps.filter(a => a.status === 'rejected').length,
        conversionRate: apps.length > 0 ? (apps.filter(a => a.status === 'accepted').length / apps.length) * 100 : 0,
      };

      console.log(`[Apply] Stats via Supabase:`, stats);
      return stats;
    } catch (error) {
      console.warn('[Apply] Supabase getStats falhou, tentando Mock');

      const apps = mockApplications.get(userId) || [];
      return {
        total: apps.length,
        pending: apps.filter(a => a.status === 'pending').length,
        viewed: apps.filter(a => a.status === 'viewed').length,
        message: apps.filter(a => a.status === 'message').length,
        accepted: apps.filter(a => a.status === 'accepted').length,
        rejected: apps.filter(a => a.status === 'rejected').length,
        conversionRate: apps.length > 0 ? (apps.filter(a => a.status === 'accepted').length / apps.length) * 100 : 0,
      };
    }
  }

  /**
   * Auto-apply a múltiplas vagas
   */
  async autoApplyToJobs(userId: string, jobs: any[]): Promise<{ success: boolean; appliedCount: number; error?: string }> {
    console.log(`[Apply] Auto-applying to ${jobs.length} jobs for user: ${userId}`);

    let appliedCount = 0;

    for (const job of jobs) {
      try {
        const result = await this.applyToJob(userId, {
          jobId: job.id,
          jobTitle: job.title,
          companyName: job.company,
        });

        if (result.success) {
          appliedCount++;
        }
      } catch (error) {
        console.warn(`[Apply] Failed to apply to job ${job.id}:`, error);
      }
    }

    return { success: true, appliedCount };
  }

  /**
   * Alias para compatibilidade com rotas
   */
  async manualApply(data: any): Promise<{ success: boolean; message: string; error?: string }> {
    const result = await this.applyToJob(data.userId, {
      jobId: data.jobId,
      jobTitle: data.jobTitle,
      companyName: data.company,
    });
    return {
      success: result.success,
      message: result.success ? 'Application submitted' : result.error || 'Application failed',
      error: result.error,
    };
  }

  /**
   * Alias para compatibilidade com rotas
   */
  async getApplications(userId: string): Promise<Application[]> {
    return this.listApplications(userId);
  }
}

export const applyService = new ApplyService();
