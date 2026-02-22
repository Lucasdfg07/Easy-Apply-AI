import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
// @ts-ignore
import mammoth from 'mammoth';

interface UploadedFile {
  filename: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

interface Resume {
  id?: string;
  user_id?: string;
  file_name?: string;
  file_type?: string;
  file_size?: number;
  text_content?: string;
  created_at?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];

export class ResumeService {
  /**
   * Validate uploaded file
   */
  async validateFile(file: UploadedFile): Promise<{ valid: boolean; error?: string }> {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: `File size exceeds maximum of ${MAX_FILE_SIZE / 1024 / 1024}MB` };
    }

    // Check file type
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return { valid: false, error: 'Invalid file type. Allowed: PDF, DOCX, TXT' };
    }

    // Check extension
    const ext = path.extname(file.filename).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return { valid: false, error: 'Invalid file extension. Allowed: .pdf, .docx, .txt' };
    }

    return { valid: true };
  }

  /**
   * Extract text from file
   */
  async extractText(file: UploadedFile): Promise<{ success: boolean; text?: string; error?: string }> {
    try {
      const ext = path.extname(file.filename).toLowerCase();

      let text = '';

      if (ext === '.pdf') {
        const data = await pdfParse(file.buffer);
        text = data.text;
      } else if (ext === '.docx') {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        text = result.value;
      } else if (ext === '.txt') {
        text = file.buffer.toString('utf-8');
      }

      // Limit text to first 5000 characters
      const limited = text.substring(0, 5000).trim();

      return { success: true, text: limited };
    } catch (error) {
      console.error('Text extraction error:', error);
      return { success: false, error: 'Failed to extract text from file' };
    }
  }

  /**
   * Upload resume - mock implementation
   */
  async uploadResume(userId: string, file: UploadedFile): Promise<{ success: boolean; resumeId?: string; error?: string }> {
    console.log(`[Resume Mock] Uploading resume for user: ${userId}`);

    // Validate
    const validation = await this.validateFile(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Extract text
    const extraction = await this.extractText(file);
    if (!extraction.success) {
      return { success: false, error: extraction.error };
    }

    // Mock storage
    const resumeId = `resume_${Date.now()}`;
    console.log(`[Resume Mock] Resume uploaded successfully. ID: ${resumeId}`);

    return { success: true, resumeId };
  }

  /**
   * Get resume - mock implementation
   */
  async getResume(userId: string, resumeId: string): Promise<Resume | null> {
    console.log(`[Resume Mock] Retrieving resume: ${resumeId}`);
    // Mock retrieval
    return null;
  }

  /**
   * Delete resume - mock implementation
   */
  async deleteResume(userId: string, resumeId: string): Promise<{ success: boolean; error?: string }> {
    console.log(`[Resume Mock] Deleting resume: ${resumeId}`);
    // Mock deletion
    return { success: true };
  }

  /**
   * List resumes - mock implementation
   */
  async listResumes(userId: string): Promise<Resume[]> {
    console.log(`[Resume Mock] Listing resumes for user: ${userId}`);
    // Mock list
    return [];
  }

  /**
   * Alias for uploadResume for backward compatibility
   */
  async uploadFile(userId: string, file: UploadedFile): Promise<{ success: boolean; resumeId?: string; error?: string }> {
    return this.uploadResume(userId, file);
  }

  /**
   * Alias for listResumes for backward compatibility
   */
  async getResumes(userId: string): Promise<Resume[]> {
    return this.listResumes(userId);
  }

  /**
   * Get resume preview - mock implementation
   */
  async getResumePreview(userId: string, resumeId: string): Promise<{ success: boolean; text?: string; error?: string }> {
    console.log(`[Resume Mock] Getting preview for resume: ${resumeId}`);
    // Mock preview
    return { success: true, text: 'This is a mock resume preview...' };
  }
}

export const resumeService = new ResumeService();
