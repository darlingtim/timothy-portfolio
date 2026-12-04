const jsonRequest = (schema: string) => ({
  required: true,
  content: {
    'application/json': {
      schema: { $ref: `#/components/schemas/${schema}` }
    }
  }
});

const okResponse = {
  '200': { description: 'Request completed successfully.' },
  '400': { description: 'The request payload is invalid or incomplete.' },
  '500': { description: 'The server could not complete the request.' }
};

const adminSecurity = [{ AdminBearer: [] }, { AdminTokenHeader: [] }];

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Timothy Ododo Portfolio API',
    version: '1.0.0',
    description: 'API for portfolio content, contact messages, authentication, and media management.'
  },
  servers: [{ url: '/', description: 'Current server' }],
  tags: [
    { name: 'Health' },
    { name: 'Authentication' },
    { name: 'Portfolio data' },
    { name: 'Contact' },
    { name: 'Email' },
    { name: 'Media' },
    { name: 'Git integration' }
  ],
  components: {
    securitySchemes: {
      AdminBearer: {
        type: 'http',
        scheme: 'bearer',
        description: 'Admin session token returned after successful 2FA verification.'
      },
      AdminTokenHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'x-admin-token',
        description: 'Alternative header for an admin session token.'
      }
    },
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'string' } }
      },
      Credentials: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', format: 'password' },
          channel: { type: 'string', enum: ['email', 'sms'], default: 'email' }
        }
      },
      SendOtp: {
        type: 'object',
        required: ['tempToken'],
        properties: {
          tempToken: { type: 'string' },
          channel: { type: 'string', enum: ['email', 'sms'], default: 'email' }
        }
      },
      VerifyOtp: {
        type: 'object',
        required: ['tempToken', 'code'],
        properties: {
          tempToken: { type: 'string' },
          code: { type: 'string', description: 'The verification code or configured recovery code.' }
        }
      },
      PortfolioData: {
        type: 'object',
        description: 'Portfolio data object. Its fields depend on the configured portfolio content.'
      },
      ContactMessage: {
        type: 'object',
        required: ['name', 'email', 'message'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          subject: { type: 'string' },
          message: { type: 'string' }
        }
      },
      Reply: {
        type: 'object',
        required: ['to', 'body'],
        properties: {
          to: { type: 'string', format: 'email' },
          toName: { type: 'string' },
          subject: { type: 'string' },
          body: { type: 'string' },
          originalMessageId: { type: 'string' }
        }
      },
      UploadImage: {
        type: 'object',
        required: ['imageData'],
        properties: {
          imageData: { type: 'string', description: 'Image data URL or base64-encoded image.' },
          filename: { type: 'string' },
          isAvatar: { type: 'boolean' },
          caption: { type: 'string' },
          tag: { type: 'string' },
          category: { type: 'string' }
        }
      },
      ImageUrls: {
        type: 'object',
        required: ['urls'],
        properties: {
          urls: { type: 'array', items: { type: 'string' } }
        }
      },
      MoveImages: {
        type: 'object',
        required: ['urls', 'targetCategory'],
        properties: {
          urls: { type: 'array', items: { type: 'string' } },
          targetCategory: { type: 'string' }
        }
      },
      GitConnection: {
        type: 'object',
        required: ['owner', 'repo'],
        properties: {
          owner: { type: 'string' },
          repo: { type: 'string' },
          token: { type: 'string', description: 'Optional GitHub token for private repositories.' },
          branch: { type: 'string', default: 'main' }
        }
      },
      GitCommit: {
        type: 'object',
        required: ['owner', 'repo', 'token'],
        properties: {
          owner: { type: 'string' },
          repo: { type: 'string' },
          token: { type: 'string', writeOnly: true },
          branch: { type: 'string', default: 'main' },
          commitMessage: { type: 'string' },
          data: { $ref: '#/components/schemas/PortfolioData' }
        }
      }
    }
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API health',
        responses: {
          '200': {
            description: 'Service is healthy.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    time: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Start admin login and send a 2FA code',
        requestBody: jsonRequest('Credentials'),
        responses: {
          '200': { description: '2FA required; response contains a temporary token and masked destination.' },
          '400': { description: 'Email or password is missing.' },
          '401': { description: 'Credentials were rejected.' }
        }
      }
    },
    '/api/auth/send-otp': {
      post: {
        tags: ['Authentication'],
        summary: 'Send or switch the 2FA delivery channel',
        requestBody: jsonRequest('SendOtp'),
        responses: okResponse
      }
    },
    '/api/auth/verify-2fa': {
      post: {
        tags: ['Authentication'],
        summary: 'Verify a 2FA code and create an admin session',
        requestBody: jsonRequest('VerifyOtp'),
        responses: {
          ...okResponse,
          '429': { description: 'Too many verification attempts.' }
        }
      }
    },
    '/api/auth/session': {
      get: {
        tags: ['Authentication'],
        summary: 'Check the current admin session',
        responses: { '200': { description: 'Returns authentication status and user details when authenticated.' } }
      }
    },
    '/api/auth/logout': {
      post: {
        tags: ['Authentication'],
        summary: 'End the current admin session',
        responses: { '200': { description: 'Session logout result.' } }
      }
    },
    '/api/data': {
      get: {
        tags: ['Portfolio data'],
        summary: 'Get portfolio content',
        description: 'Unauthenticated responses contain privacy-sanitized contact messages.',
        responses: { '200': { description: 'Portfolio data and admin access status.' } }
      },
      post: {
        tags: ['Portfolio data'],
        summary: 'Update portfolio content',
        description: 'Requires admin authentication in production.',
        security: adminSecurity,
        requestBody: jsonRequest('PortfolioData'),
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    },
    '/api/contact': {
      post: {
        tags: ['Contact'],
        summary: 'Submit a contact message',
        requestBody: jsonRequest('ContactMessage'),
        responses: okResponse
      }
    },
    '/api/reply': {
      post: {
        tags: ['Email'],
        summary: 'Reply to a contact message',
        description: 'Requires admin authentication in production.',
        security: adminSecurity,
        requestBody: jsonRequest('Reply'),
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    },
    '/api/mail/status': {
      get: {
        tags: ['Email'],
        summary: 'Get outgoing email configuration status',
        responses: { '200': { description: 'Safe summary of the configured email provider.' } }
      }
    },
    '/api/upload-image': {
      post: {
        tags: ['Media'],
        summary: 'Upload an image',
        description: 'Alias: POST /api/upload-photo. Requires admin authentication in production.',
        security: adminSecurity,
        requestBody: jsonRequest('UploadImage'),
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    },
    '/api/images/categories': {
      get: {
        tags: ['Media'],
        summary: 'List image categories',
        responses: { '200': { description: 'Category names mapped to image URLs.' } }
      }
    },
    '/api/images': {
      get: {
        tags: ['Media'],
        summary: 'List images in the media library',
        responses: { '200': { description: 'Uploaded, portfolio-referenced, and preset images.' } }
      }
    },
    '/api/images/move': {
      post: {
        tags: ['Media'],
        summary: 'Move images to a category',
        description: 'Requires admin authentication in production.',
        security: adminSecurity,
        requestBody: jsonRequest('MoveImages'),
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    },
    '/api/images/delete': {
      post: {
        tags: ['Media'],
        summary: 'Delete images',
        description: 'Requires admin authentication in production.',
        security: adminSecurity,
        requestBody: jsonRequest('ImageUrls'),
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    },
    '/api/images/deduplicate': {
      post: {
        tags: ['Media'],
        summary: 'Remove duplicate images',
        description: 'Requires admin authentication in production.',
        security: adminSecurity,
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    },
    '/api/git/test-connection': {
      post: {
        tags: ['Git integration'],
        summary: 'Test a GitHub repository connection',
        requestBody: jsonRequest('GitConnection'),
        responses: {
          ...okResponse,
          '404': { description: 'GitHub could not find the repository.' }
        }
      }
    },
    '/api/git/commit': {
      post: {
        tags: ['Git integration'],
        summary: 'Commit portfolio data to GitHub',
        description: 'Requires admin authentication in production.',
        security: adminSecurity,
        requestBody: jsonRequest('GitCommit'),
        responses: {
          ...okResponse,
          '403': { description: 'Admin authentication is required.' }
        }
      }
    }
  }
};

export default openApiSpec;
