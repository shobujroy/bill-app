"use client";
import Sidebar from '@/components/Sidebar';
import { Providers } from './providers';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { Plus_Jakarta_Sans, Open_Sans, Noto_Sans_Bengali } from 'next/font/google'; // Import fonts
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['200', '400', '600', '800'] 
});

// Configure Open Sans for Body/Data
const openSans = Open_Sans({ 
  subsets: ['latin'],
  variable: '--font-open',
  weight: ['300', '400', '600', '800'] 
});

// Configure Noto Sans Bengali
const bengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-bengali',
  weight: ['400', '700']
});


// Create a Guard component to handle the logic
function AuthGuard({ children }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // If not logged in and not on login page, go to login
    if (status === 'unauthenticated' && pathname !== '/login') {
      router.push('/login');
    }
    // If logged in and on login page, go to dashboard
    if (status === 'authenticated' && pathname === '/login') {
      router.push('/dashboard');
    }
  }, [status, pathname, router]);

  if (status === 'loading') {
    return <div className="h-screen w-full flex items-center justify-center font-black animate-pulse">LOADING...</div>;
  }

  return children;
}

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login' || pathname === '/logout';

  
  return (
 <html lang="en" className={`${jakarta.variable} ${openSans.variable} ${bengali.variable}`}>
      <body className="bg-[#F8FAFC] font-open text-slate-900 antialiased">
        <Providers>
          <AuthGuard>
            <div className="flex">
              {!isLoginPage && <Sidebar />}
              <main className={`flex-1 min-h-screen relative ${!isLoginPage ? 'ml-72' : ''}`}>
                {children}
              </main>
            </div>
          </AuthGuard>
        </Providers>
      </body>
    </html>
  );
}