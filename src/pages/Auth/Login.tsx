import { useState } from 'react';
import { useAuth } from '../../store/rbac';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card, CardHeader, CardBody } from '../../components/atoms';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [role, setRole] = useState('admin');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate loading for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    login({ id: 'u1', name, roles: [role as any] });
    navigate('/mfa');
    setIsLoading(false);
  };

  const roleOptions = [
    { value: 'admin', label: 'Administrator', description: 'Full system access' },
    { value: 'clerk', label: 'Agent', description: 'Staff member access' },
    { value: 'member', label: 'Member', description: 'Council member access' },
    { value: 'guest', label: 'Guest', description: 'Limited access' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Welcome Back</h1>
          <p className="text-neutral-600">Sign in to access your council dashboard</p>
        </div>

        {/* Login Form */}
        <Card variant="default" className="shadow-xl border-0">
          <CardHeader className="p-6 pb-4">
            <h2 className="text-lg font-semibold text-neutral-900">Sign In</h2>
            <p className="text-sm text-neutral-600 mt-1">Enter your credentials to continue</p>
          </CardHeader>
          
          <CardBody className="p-6 pt-0">
            <form onSubmit={onSubmit} className="space-y-6">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                }
              />

              <div className="space-y-2">
                <label className="block text-sm font-medium text-neutral-700">
                  Role
                </label>
                <div className="space-y-2">
                  {roleOptions.map((option) => (
                    <label
                      key={option.value}
                      className={`flex items-start p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        role === option.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={role === option.value}
                        onChange={(e) => setRole(e.target.value)}
                        className="mt-1 w-4 h-4 text-primary-600 border-neutral-300 focus:ring-primary-500"
                      />
                      <div className="ml-3">
                        <div className="font-medium text-neutral-900">{option.label}</div>
                        <div className="text-sm text-neutral-600">{option.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                loading={isLoading}
                rightIcon={
                  !isLoading ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  ) : undefined
                }
              >
                {isLoading ? 'Signing In...' : 'Continue to MFA'}
              </Button>
            </form>

            {/* Additional Info */}
            <div className="mt-6 pt-6 border-t border-neutral-200">
              <div className="flex items-center justify-center text-sm text-neutral-600">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure authentication required
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-neutral-500">
          <p>Protected by enterprise-grade security</p>
        </div>
      </div>
    </div>
  );
}