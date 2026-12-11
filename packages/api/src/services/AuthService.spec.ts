/**
 * Tests para AuthService
 * Cubre autenticación, registro y gestión de usuarios
 */

import { AuthService } from './AuthService.js';

// Mock de Supabase
jest.mock('../config/supabase', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      getSession: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      getUser: jest.fn(),
      admin: {
        updateUserById: jest.fn(),
      },
    },
    from: jest.fn(),
  },
}));

describe('AuthService', () => {
  let mockFrom: jest.Mock;
  let mockSelect: jest.Mock;
  let mockInsert: jest.Mock;
  let mockUpsert: jest.Mock;
  let mockUpdate: jest.Mock;
  let mockEq: jest.Mock;
  let mockSingle: jest.Mock;
  // Use dynamic import to get the mocked module (ESM-safe)
  let supabase: jest.Mocked<any>;

  beforeAll(async () => {
    const mod = await import('../config/supabase.js');
    supabase = jest.mocked(mod.supabase);
  });

  beforeEach(() => {
    jest.clearAllMocks();

    mockSingle = jest.fn();
    mockEq = jest.fn().mockReturnValue({ single: mockSingle, select: jest.fn().mockReturnValue({ single: mockSingle }) });
    mockSelect = jest.fn().mockReturnValue({ eq: mockEq, single: mockSingle });
    mockInsert = jest.fn().mockReturnValue({ select: mockSelect });
    mockUpsert = jest.fn().mockReturnValue({ select: mockSelect });
    mockUpdate = jest.fn().mockReturnValue({ eq: mockEq, select: mockSelect });
    mockFrom = jest.fn().mockReturnValue({
      insert: mockInsert,
      upsert: mockUpsert,
      select: mockSelect,
      update: mockUpdate,
    });

    supabase.from = mockFrom;
    supabase.auth.getSession = jest.fn().mockResolvedValue({ data: null });
  });

  describe('signup', () => {
    const validSignupData = {
      email: 'test@example.com',
      password: 'Password123!',
      fullName: 'Test User',
    };

    const mockAuthUser = {
      id: 'user-123',
      email: 'test@example.com',
    };

    const mockUserData = {
      id: 'user-123',
      email: 'test@example.com',
      full_name: 'Test User',
      language: 'es',
      theme: 'light',
    };

    it('should successfully register a new user', async () => {
      supabase.auth.signUp.mockResolvedValue({
        data: {
          user: mockAuthUser,
          session: {
            access_token: 'token-123',
            refresh_token: 'refresh-123',
            expires_in: 3600,
          },
        },
        error: null,
      });

      mockSingle.mockResolvedValue({
        data: mockUserData,
        error: null,
      });

      const result = await AuthService.signup(
        validSignupData.email,
        validSignupData.password,
        validSignupData.fullName,
        true
      );

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: validSignupData.email,
        password: validSignupData.password,
        options: {
          emailRedirectTo: expect.any(String),
          data: {
            full_name: validSignupData.fullName,
            accepted_terms_at: expect.any(String),
            terms_version: '2026-12-11',
          },
        },
      });
      expect(mockFrom).toHaveBeenCalledWith('users');
      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'user-123', full_name: 'Test User' }),
        { onConflict: 'id' }
      );
      expect(result.user).toEqual(mockUserData);
      expect(result.session?.access_token).toBe('token-123');
      expect(result.confirmationRequired).toBe(false);
    });

    it('should return confirmationRequired when session is null', async () => {
      supabase.auth.signUp.mockResolvedValue({
        data: {
          user: mockAuthUser,
          session: null,
        },
        error: null,
      });

      mockSingle.mockResolvedValue({
        data: mockUserData,
        error: null,
      });

      const result = await AuthService.signup(
        validSignupData.email,
        validSignupData.password,
        validSignupData.fullName,
        true
      );

      expect(result.confirmationRequired).toBe(true);
      expect(result.session).toBeNull();
    });

    it('should throw error if email is missing', async () => {
      await expect(
        AuthService.signup('', 'password', 'Name')
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Email, password, and full name are required',
      });
    });

    it('should throw error if password is missing', async () => {
      await expect(
        AuthService.signup('test@example.com', '', 'Name')
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Email, password, and full name are required',
      });
    });

    it('should throw error if full name is missing', async () => {
      await expect(
        AuthService.signup('test@example.com', 'password', '')
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Email, password, and full name are required',
      });
    });

    it('should reject signup when terms are not accepted', async () => {
      await expect(
        AuthService.signup(
          validSignupData.email,
          validSignupData.password,
          validSignupData.fullName
        )
      ).rejects.toEqual({
        statusCode: 400,
        message: 'You must accept the terms and the privacy policy',
      });
      expect(supabase.auth.signUp).not.toHaveBeenCalled();
    });

    it('should handle Supabase auth error', async () => {
      supabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Email already registered' },
      });

      await expect(
        AuthService.signup(
          validSignupData.email,
          validSignupData.password,
          validSignupData.fullName,
          true
        )
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Email already registered',
      });
    });

    it('should handle user creation failure', async () => {
      supabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: null,
      });

      await expect(
        AuthService.signup(
          validSignupData.email,
          validSignupData.password,
          validSignupData.fullName,
          true
        )
      ).rejects.toEqual({
        statusCode: 500,
        message: 'Failed to create user',
      });
    });

    it('should handle database error when creating user profile', async () => {
      supabase.auth.signUp.mockResolvedValue({
        data: {
          user: mockAuthUser,
          session: { access_token: 'token' },
        },
        error: null,
      });

      mockSingle.mockResolvedValue({
        data: null,
        error: { message: 'Database error' },
      });

      await expect(
        AuthService.signup(
          validSignupData.email,
          validSignupData.password,
          validSignupData.fullName,
          true
        )
      ).rejects.toEqual({
        statusCode: 500,
        message: 'Failed to create user profile',
      });
    });
  });

  describe('signin', () => {
    const mockAuthData = {
      user: { id: 'user-123', email: 'test@example.com' },
      session: {
        access_token: 'token-123',
        refresh_token: 'refresh-123',
        expires_in: 3600,
      },
    };

    const mockUserData = {
      id: 'user-123',
      email: 'test@example.com',
      full_name: 'Test User',
    };

    it('should successfully sign in a user', async () => {
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: mockAuthData,
        error: null,
      });

      mockSingle.mockResolvedValue({
        data: mockUserData,
        error: null,
      });

      const result = await AuthService.signin('test@example.com', 'password');

      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password',
      });
      expect(result.user).toEqual(mockUserData);
      expect(result.session.access_token).toBe('token-123');
    });

    it('should throw error for invalid credentials', async () => {
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' },
      });

      await expect(
        AuthService.signin('test@example.com', 'wrongpassword')
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid email or password',
      });
    });

    it('should handle authentication failure when user is null', async () => {
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: null,
      });

      await expect(
        AuthService.signin('test@example.com', 'password')
      ).rejects.toEqual({
        statusCode: 500,
        message: 'Authentication failed',
      });
    });

    it('should handle database error when fetching user data', async () => {
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: mockAuthData,
        error: null,
      });

      mockSingle.mockResolvedValue({
        data: null,
        error: { message: 'Database error' },
      });

      await expect(
        AuthService.signin('test@example.com', 'password')
      ).rejects.toEqual({
        statusCode: 500,
        message: 'Failed to fetch user data',
      });
    });
  });

  describe('getCurrentUser', () => {
    const mockUserData = {
      id: 'user-123',
      email: 'test@example.com',
      full_name: 'Test User',
    };

    it('should get current user successfully', async () => {
      mockSingle.mockResolvedValue({
        data: mockUserData,
        error: null,
      });

      const result = await AuthService.getCurrentUser('user-123');

      expect(mockFrom).toHaveBeenCalledWith('users');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('id', 'user-123');
      expect(result).toEqual(mockUserData);
    });

    it('should throw error if user not found', async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { message: 'Not found' },
      });

      await expect(AuthService.getCurrentUser('invalid-id')).rejects.toEqual({
        statusCode: 404,
        message: 'User not found',
      });
    });
  });

  describe('updateUser', () => {
    const mockUpdatedUser = {
      id: 'user-123',
      email: 'test@example.com',
      full_name: 'Updated Name',
      language: 'en',
    };

    it('should update user successfully', async () => {
      mockSingle.mockResolvedValue({
        data: mockUpdatedUser,
        error: null,
      });

      const updates = { full_name: 'Updated Name', language: 'en' as const };
      const result = await AuthService.updateUser('user-123', updates);

      expect(mockFrom).toHaveBeenCalledWith('users');
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          full_name: 'Updated Name',
          language: 'en',
          updated_at: expect.any(String),
        })
      );
      expect(mockEq).toHaveBeenCalledWith('id', 'user-123');
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should throw error on update failure', async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { message: 'Update failed' },
      });

      await expect(
        AuthService.updateUser('user-123', { full_name: 'New Name' })
      ).rejects.toEqual({
        statusCode: 500,
        message: 'Failed to update user',
      });
    });
  });

  describe('forgotPassword', () => {
    it('should send reset email successfully', async () => {
      supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });

      await expect(
        AuthService.forgotPassword('test@example.com')
      ).resolves.toBeUndefined();

      expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        { redirectTo: expect.stringContaining('/auth/callback') }
      );
    });

    it('should throw 400 when email is missing', async () => {
      await expect(AuthService.forgotPassword('')).rejects.toEqual({
        statusCode: 400,
        message: 'Email is required',
      });

      expect(supabase.auth.resetPasswordForEmail).not.toHaveBeenCalled();
    });

    it('should throw 429 for Supabase rate-limit (security purposes)', async () => {
      supabase.auth.resetPasswordForEmail.mockResolvedValue({
        error: { message: 'For security purposes, you can only request this after 60 seconds.' },
      });

      await expect(
        AuthService.forgotPassword('test@example.com')
      ).rejects.toEqual({
        statusCode: 429,
        message: 'RATE_LIMIT_EXCEEDED',
      });
    });

    it('should throw 429 for Supabase rate-limit (rate limit message)', async () => {
      supabase.auth.resetPasswordForEmail.mockResolvedValue({
        error: { message: 'Email rate limit exceeded' },
      });

      await expect(
        AuthService.forgotPassword('test@example.com')
      ).rejects.toEqual({
        statusCode: 429,
        message: 'RATE_LIMIT_EXCEEDED',
      });
    });

    it('should throw 400 for other Supabase errors', async () => {
      supabase.auth.resetPasswordForEmail.mockResolvedValue({
        error: { message: 'Unable to send email' },
      });

      await expect(
        AuthService.forgotPassword('test@example.com')
      ).rejects.toEqual({
        statusCode: 400,
        message: 'FORGOT_PASSWORD_FAILED',
      });
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'user-123' } },
        error: null,
      });
      supabase.auth.admin.updateUserById.mockResolvedValue({ error: null });

      await expect(
        AuthService.resetPassword('valid-token', 'NewPass123!')
      ).resolves.toBeUndefined();

      expect(supabase.auth.getUser).toHaveBeenCalledWith('valid-token');
      expect(supabase.auth.admin.updateUserById).toHaveBeenCalledWith(
        'user-123',
        { password: 'NewPass123!' }
      );
    });

    it('should throw 400 when access token is missing', async () => {
      await expect(
        AuthService.resetPassword('', 'NewPass123!')
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Access token and new password are required',
      });

      expect(supabase.auth.getUser).not.toHaveBeenCalled();
    });

    it('should throw 400 when new password is missing', async () => {
      await expect(
        AuthService.resetPassword('valid-token', '')
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Access token and new password are required',
      });

      expect(supabase.auth.getUser).not.toHaveBeenCalled();
    });

    it('should throw 401 for invalid or expired token', async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'Invalid JWT' },
      });

      await expect(
        AuthService.resetPassword('expired-token', 'NewPass123!')
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid or expired reset token',
      });

      expect(supabase.auth.admin.updateUserById).not.toHaveBeenCalled();
    });

    it('should throw 401 when getUser returns no user without error', async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(
        AuthService.resetPassword('token-no-user', 'NewPass123!')
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid or expired reset token',
      });
    });

    it('should throw 500 when password update fails', async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'user-123' } },
        error: null,
      });
      supabase.auth.admin.updateUserById.mockResolvedValue({
        error: { message: 'Update failed' },
      });

      await expect(
        AuthService.resetPassword('valid-token', 'NewPass123!')
      ).rejects.toEqual({
        statusCode: 500,
        message: 'Failed to update password',
      });
    });
  });
});
