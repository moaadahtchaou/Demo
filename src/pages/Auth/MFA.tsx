import { useState, useEffect } from 'react';
import { useAuth } from '../../store/rbac';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardBody } from '../../components/atoms/Card';
import { Button } from '../../components/atoms/Button';
import { Input } from '../../components/atoms/Input';
import { Badge } from '../../components/atoms/Badge';

export default function MFA() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 3;

  // Timer for code expiration
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(timeLeft === 0);
    }
  }, [resendCooldown, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (code.length !== 6) {
      alert('Le code doit contenir exactement 6 chiffres');
      return;
    }

    if (attempts >= maxAttempts) {
      alert('Nombre maximum de tentatives atteint. Veuillez demander un nouveau code.');
      return;
    }

    setIsVerifying(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simple validation for demo (in real app, this would be server-side)
    if (code === '123456' || code.length === 6) {
      login({ ...(user as any), mfaVerified: true });
      navigate('/dashboard');
    } else {
      setAttempts(prev => prev + 1);
      setCode('');
      alert(`Code invalide. Tentatives restantes: ${maxAttempts - attempts - 1}`);
    }
    
    setIsVerifying(false);
  };

  const resendCode = async () => {
    if (!canResend || resendCooldown > 0) return;
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setTimeLeft(300); // Reset to 5 minutes
    setResendCooldown(60); // 1 minute cooldown
    setCanResend(false);
    setAttempts(0); // Reset attempts
    setCode('');
    
    alert('Un nouveau code a été envoyé');
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
  };

  const isExpired = timeLeft === 0;
  const attemptsRemaining = maxAttempts - attempts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl">
          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-neutral-900">
              Vérification MFA
            </h1>
            <p className="text-neutral-600 mt-2">
              Saisissez le code de vérification envoyé à votre appareil
            </p>
          </CardHeader>
          
          <CardBody className="space-y-6">
            {/* Status indicators */}
            <div className="flex flex-wrap gap-2 justify-center">
              {!isExpired ? (
                <Badge variant="primary" size="sm">
                  Expire dans {formatTime(timeLeft)}
                </Badge>
              ) : (
                <Badge variant="danger" size="sm">
                  Code expiré
                </Badge>
              )}
              
              {attemptsRemaining < maxAttempts && (
                <Badge variant="warning" size="sm">
                  {attemptsRemaining} tentative{attemptsRemaining > 1 ? 's' : ''} restante{attemptsRemaining > 1 ? 's' : ''}
                </Badge>
              )}
            </div>

            <form onSubmit={verify} className="space-y-4">
              <div>
                <Input
                  label="Code de vérification"
                  value={code}
                  onChange={handleCodeChange}
                  placeholder="000000"
                  maxLength={6}
                  className="text-center text-2xl font-mono tracking-widest"
                  disabled={isExpired || attempts >= maxAttempts}
                  error={attempts > 0 ? `Code incorrect (${attemptsRemaining} tentatives restantes)` : undefined}
                />
                <p className="text-xs text-neutral-500 mt-2 text-center">
                  Saisissez le code à 6 chiffres
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                loading={isVerifying}
                disabled={code.length !== 6 || isExpired || attempts >= maxAttempts}
              >
                {isVerifying ? 'Vérification...' : 'Vérifier le code'}
              </Button>
            </form>

            {/* Resend section */}
            <div className="text-center space-y-3">
              <p className="text-sm text-neutral-600">
                Vous n'avez pas reçu le code ?
              </p>
              
              <Button
                variant="outline"
                onClick={resendCode}
                disabled={!canResend || resendCooldown > 0}
                className="w-full"
              >
                {resendCooldown > 0 
                  ? `Renvoyer dans ${resendCooldown}s`
                  : 'Renvoyer le code'
                }
              </Button>
            </div>

            {/* Help text */}
            <div className="bg-neutral-50 rounded-lg p-4">
              <h3 className="font-medium text-neutral-900 mb-2">
                Informations importantes
              </h3>
              <ul className="text-sm text-neutral-600 space-y-1">
                <li>• Le code est valide pendant 5 minutes</li>
                <li>• Vous avez 3 tentatives maximum</li>
                <li>• Le code serait envoyé par SMS/Email par le backend</li>
                <li>• Pour la démo, utilisez le code: <code className="bg-neutral-200 px-1 rounded">123456</code></li>
              </ul>
            </div>

            {/* Back to login */}
            <div className="text-center">
              <Button
                variant="ghost"
                onClick={() => navigate('/login')}
                className="text-sm"
              >
                ← Retour à la connexion
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}