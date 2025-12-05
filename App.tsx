import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getFinancialTip } from './services/geminiService';
import type { User, Transaction, Merchant, ModalType, BillItem, SplitBillFriend, SplitMethod, SplitBill, Product, CartItem, Voucher, MenuItem } from './types';
import { MOCK_USER, MOCK_TRANSACTIONS, MOCK_MERCHANTS, MOCK_PRODUCTS, MOCK_MENU_ITEMS } from './constants';
import { SendIcon, RequestIcon, SplitBillIcon, MerchantIcon, CreditIcon, DebitIcon, PlusIcon, MinusIcon, QrCodeIcon } from './components/icons';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { Input } from './components/Input';
import { Modal } from './components/Modal';


// Helper Components defined outside the main App component to prevent re-rendering issues
const Header: React.FC<{ user: User, onProfileClick: () => void }> = ({ user, onProfileClick }) => (
    <header className="bg-gh-navy text-white p-4 flex justify-between items-center sticky top-0 z-10 shadow-lg">
        <div>
            <h1 className="text-xl font-bold">Hello, {user.name.split(' ')[0]}!</h1>
            <p className="text-xs text-gray-300">Welcome back to your PayGH Wallet</p>
        </div>
        <button onClick={onProfileClick} className="flex items-center space-x-2">
            <img src={user.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full border-2 border-gh-teal" />
        </button>
    </header>
);

const BalanceCard: React.FC<{ balance: number, onAdd: () => void, onWithdraw: () => void }> = ({ balance, onAdd, onWithdraw }) => (
    <Card className="bg-gradient-to-br from-gh-navy to-blue-900 text-white text-center">
        <p className="text-sm opacity-80">Total Balance</p>
        <p className="text-4xl font-bold my-2">GHS {balance.toFixed(2)}</p>
        <div className="flex justify-center space-x-4 mt-4">
            <Button onClick={onAdd} className="bg-white/20 hover:bg-white/30 text-white flex-1 flex items-center justify-center gap-2">
                <PlusIcon className="w-5 h-5" /> Add Funds
            </Button>
            <Button onClick={onWithdraw} className="bg-white/20 hover:bg-white/30 text-white flex-1 flex items-center justify-center gap-2">
                <MinusIcon className="w-5 h-5" /> Withdraw
            </Button>
        </div>
    </Card>
);

const QuickActions: React.FC<{ onAction: (action: ModalType) => void }> = ({ onAction }) => {
    const actions = [
        { label: 'Send', icon: <SendIcon className="w-6 h-6" />, action: 'send' as ModalType },
        { label: 'Request', icon: <RequestIcon className="w-6 h-6" />, action: 'request' as ModalType },
        { label: 'Scan QR', icon: <QrCodeIcon className="w-6 h-6" />, action: 'scan' as ModalType },
        { label: 'Split Bill', icon: <SplitBillIcon className="w-6 h-6" />, action: 'split' as ModalType },
        { label: 'Merchants', icon: <MerchantIcon className="w-6 h-6" />, action: 'merchant' as ModalType },
    ];

    return (
        <div className="flex justify-around items-start text-center">
             {actions.map(({ label, icon, action }) => (
                <button key={label} onClick={() => onAction(action)} className="flex flex-col items-center justify-start p-1 rounded-lg hover:bg-gray-200 transition-colors w-[65px]">
                    <div className="bg-teal-100 text-gh-teal p-3 rounded-full mb-2">{icon}</div>
                    <span className="text-xs font-medium text-gh-navy leading-tight">{label}</span>
                </button>
            ))}
        </div>
    );
};

const FinancialTip: React.FC<{ tip: string, isLoading: boolean }> = ({ tip, isLoading }) => (
    <Card className="bg-teal-50 border-l-4 border-gh-teal">
        <p className="font-bold text-gh-teal mb-1">Financial Tip of the Day</p>
        {isLoading ? (
             <div className="h-5 bg-gray-200 rounded-full animate-pulse w-3/4"></div>
        ) : (
            <p className="text-sm text-gray-700">{tip}</p>
        )}
    </Card>
);

const TransactionItem: React.FC<{ transaction: Transaction; showStatus?: boolean }> = ({ transaction, showStatus = false }) => {
    const getStatusBadge = () => {
        switch (transaction.status) {
            case 'completed':
                return <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">Completed</span>;
            case 'pending':
                return <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">Pending</span>;
            case 'failed':
                return <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">Failed</span>;
            default:
                return null;
        }
    };

    return (
    <li className="flex items-center justify-between py-3 border-b last:border-none border-gray-200">
        <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${transaction.type === 'credit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {transaction.type === 'credit' ? <CreditIcon className="w-5 h-5" /> : <DebitIcon className="w-5 h-5" />}
            </div>
            <div>
                <p className="font-semibold text-gh-navy">{transaction.party}</p>
                <p className="text-xs text-gray-500">{transaction.description}</p>
                    {showStatus && <div className="mt-1">{getStatusBadge()}</div>}
            </div>
        </div>
        <div className="text-right">
             <p className={`font-bold ${transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                {transaction.type === 'credit' ? '+' : '-'}GHS {transaction.amount.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500">{transaction.date}</p>
        </div>
    </li>
);
};

const QrModalContent: React.FC<{ user: User }> = ({ user }) => {
    const [mode, setMode] = useState<'scan' | 'myCode'>('scan');
    const videoRef = useRef<HTMLVideoElement>(null);
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (mode === 'scan' && !scanResult) {
            let stream: MediaStream | null = null;
            const enableCamera = async () => {
                try {
                    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                    // In a real app, you would add a QR scanning library here.
                    // We will simulate a scan for this demo.
                    setTimeout(() => {
                       if (videoRef.current && document.body.contains(videoRef.current)) { // check if component is still mounted
                         setScanResult('Simulated Scan: Payment to Papaye Fast Foods for GHS 25.50');
                       }
                    }, 3000);
                } catch (err) {
                    console.error("Error accessing camera:", err);
                    setError("Could not access camera. Please check permissions.");
                }
            };
            
            enableCamera();

            return () => {
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
            };
        }
    }, [mode, scanResult]);

    if (scanResult) {
        return (
            <div className="text-center p-4">
                <p className="text-lg font-semibold text-green-600 mb-4">QR Code Scanned Successfully!</p>
                <p className="bg-gray-100 p-3 rounded-lg text-sm text-gray-700 mb-4">{scanResult}</p>
                <p>Redirecting to payment confirmation...</p>
                {/* In a real app, this would navigate to a pre-filled payment screen */}
            </div>
        );
    }

    return (
        <div>
            <div className="flex border-b mb-4">
                <button onClick={() => setMode('scan')} className={`flex-1 py-2 font-semibold transition-colors ${mode === 'scan' ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}>Scan Code</button>
                <button onClick={() => setMode('myCode')} className={`flex-1 py-2 font-semibold transition-colors ${mode === 'myCode' ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}>My Code</button>
            </div>

            {mode === 'scan' && (
                <div className="relative w-full aspect-square bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center text-white">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                    {error && <p className="absolute text-center p-4 bg-black/50 rounded">{error}</p>}
                    {!error && <div className="absolute inset-0 border-4 border-white/50 rounded-lg m-8 animate-pulse"></div>}
                    <p className="absolute bottom-4 text-sm bg-black/50 px-2 py-1 rounded">Align QR code within the frame</p>
                </div>
            )}

            {mode === 'myCode' && (
                <div className="text-center p-4">
                     <div className="bg-white p-4 inline-block rounded-lg border shadow-sm">
                        {/* Placeholder for QR Code. In a real app, use a library to generate this */}
                        <svg className="w-48 h-48 mx-auto" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                            <path fill="#000" d="M0 0h30v30H0z m10 10h10v10H10z M70 0h30v30H70z m10 10h10v10H80z M0 70h30v30H0z m10 10h10v10H10z M40 0h10v10H40z m20 0h10v10H60z M40 20h10v10H40z m20 20h10v10H60z M0 40h10v10H0z m20 0h10v10H20z m0 20h10v10H20z m40 0h10v10H60z m20 0h10v10H80z m-40 20h10v10H40z M90 40h10v10H90z M70 60h10v10H70z M40 70h10v10H40z M50 80h10v10H50z M70 90h10v10H70z M90 70h10v10H90z M40 40h20v20H40z m5 5h10v10H45z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold mt-4 text-gh-navy">{user.name}</h3>
                    <p className="text-gray-500">{user.phone}</p>
                    <p className="mt-2 text-sm text-gray-600">Show this code to receive money.</p>
                </div>
            )}
        </div>
    );
};


export default function App() {
    // App Navigation State
    const [appScreen, setAppScreen] = useState<'splash' | 'onboarding' | 'login' | 'signup' | 'verification' | 'kyc' | 'main'>('splash');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
    const [hasCompletedKYC, setHasCompletedKYC] = useState(false);
    
    const [user, setUser] = useState<User | null>(null);
    const [showKYCModal, setShowKYCModal] = useState(false);
    const [pendingSignupData, setPendingSignupData] = useState<{ fullName: string; phone: string; email?: string; pin: string } | null>(null);
    const [verificationCode, setVerificationCode] = useState('');
    const [balance] = useState<number>(1250.75);
    const [transactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
    const [merchants] = useState<Merchant[]>(MOCK_MERCHANTS);
    const [financialTip, setFinancialTip] = useState<string>('');
    const [isLoadingTip, setIsLoadingTip] = useState<boolean>(true);
    const [activeModal, setActiveModal] = useState<ModalType>(null);
    const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
    const [sendType, setSendType] = useState<'money' | 'data' | 'callCredit' | 'services'>('money');
    
    // Split Bill State
    const [splitBillStep, setSplitBillStep] = useState<'upload' | 'review' | 'friends' | 'split' | 'track'>('upload');
    const [billImage, setBillImage] = useState<string | null>(null);
    const [isProcessingOCR, setIsProcessingOCR] = useState(false);
    const [billItems, setBillItems] = useState<BillItem[]>([]);
    const [restaurantName, setRestaurantName] = useState('');
    const [totalAmount, setTotalAmount] = useState(0);
    const [selectedFriends, setSelectedFriends] = useState<SplitBillFriend[]>([]);
    const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
    const [currentSplitBill, setCurrentSplitBill] = useState<SplitBill | null>(null);
    const [isManualEntry, setIsManualEntry] = useState(false);
    
    // Shopping Voucher State
    const [shoppingStep, setShoppingStep] = useState<'category' | 'merchant' | 'products' | 'cart' | 'checkout' | 'voucher'>('category');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [shoppingCart, setShoppingCart] = useState<CartItem[]>([]);
    const [recipientName, setRecipientName] = useState('');
    const [recipientPhone, setRecipientPhone] = useState('');
    const [currentVoucher, setCurrentVoucher] = useState<Voucher | null>(null);
    const [products] = useState<Product[]>(MOCK_PRODUCTS);
    const [menuItems] = useState<MenuItem[]>(MOCK_MENU_ITEMS);
    
    // Merchant-specific state
    const [merchantViewMode, setMerchantViewMode] = useState<'menu' | 'direct' | null>(null); // For food vendors
    const [fillingStationRef, setFillingStationRef] = useState('');
    const [attendantName, setAttendantName] = useState('');

    const fetchTip = useCallback(async () => {
        setIsLoadingTip(true);
        const tip = await getFinancialTip();
        setFinancialTip(tip);
        setIsLoadingTip(false);
    }, []);

    // Handle splash screen transition
    useEffect(() => {
        if (appScreen === 'splash') {
            const timer = setTimeout(() => {
                // Check if user has completed onboarding
                const onboardingStatus = localStorage.getItem('hasCompletedOnboarding');
                if (onboardingStatus === 'true') {
                    setAppScreen('login');
                } else {
                    setAppScreen('onboarding');
                }
            }, 2000); // 2 second splash screen
            return () => clearTimeout(timer);
        }
    }, [appScreen]);

    // Fetch tip only when in main app
    useEffect(() => {
        if (appScreen === 'main' && isAuthenticated) {
        fetchTip();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [appScreen, isAuthenticated]);

    // Helper function to check KYC before transactions
    const checkKYCBeforeTransaction = (): boolean => {
        // Block transactions if KYC is Unverified (not submitted)
        // Allow transactions if KYC is Pending (submitted, awaiting review) or Verified
        if (!user || user.kycStatus === 'Unverified') {
            setShowKYCModal(true);
            return false;
        }
        return true;
    };

    const handleAction = (action: ModalType) => {
        // Check KYC for transaction-related actions
        if (action === 'send' || action === 'request' || action === 'split' || action === 'merchant') {
            if (!checkKYCBeforeTransaction()) {
                return; // Don't open modal if KYC not verified
            }
        }
        setActiveModal(action);
    };
    
    const closeModal = () => {
        setActiveModal(null);
        setSelectedMerchant(null);
        setSendType('money'); // Reset to default when closing
        // Reset split bill state
        setSplitBillStep('upload');
        setBillImage(null);
        setBillItems([]);
        setRestaurantName('');
        setTotalAmount(0);
        setSelectedFriends([]);
        setSplitMethod('equal');
        setCurrentSplitBill(null);
        setIsManualEntry(false);
        // Reset shopping state
        setShoppingStep('category');
        setSelectedCategory(null);
        setShoppingCart([]);
        setRecipientName('');
        setRecipientPhone('');
        setCurrentVoucher(null);
        // Reset merchant-specific state
        setMerchantViewMode(null);
        setFillingStationRef('');
        setAttendantName('');
    }
    
    const handleMerchantClick = (merchant: Merchant) => {
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        setSelectedMerchant(merchant);
        setActiveModal('merchant');
        // If retail merchant, initialize shopping flow
        if (merchant.category === 'Retail') {
            setShoppingStep('products');
        }
    }

    const handleBack = () => {
        if (activeModal === 'merchant' && selectedMerchant) {
            if (selectedMerchant.category === 'Retail') {
                // Handle shopping flow back navigation
                if (shoppingStep === 'products') {
                    setShoppingStep('merchant');
                } else if (shoppingStep === 'merchant') {
                    setShoppingStep('category');
                } else if (shoppingStep === 'cart') {
                    setShoppingStep('products');
                } else if (shoppingStep === 'checkout') {
                    setShoppingStep('cart');
                } else {
            setSelectedMerchant(null);
                }
            } else if (selectedMerchant.category === 'Food' && merchantViewMode !== null) {
                // Handle food vendor back navigation
                setMerchantViewMode(null);
            } else {
                setSelectedMerchant(null);
            }
        }
    };

    const handleRequestMoney = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const formData = new FormData(e.currentTarget);
        const phone = formData.get('phone') as string;
        const amount = formData.get('amount') as string;
        const note = formData.get('note') as string;
        
        // In a real app, this would make an API call to request money
        console.log('Requesting money:', { phone, amount, note });
        
        // Show success message (in a real app, you'd use a toast notification)
        alert(`Money request sent to ${phone} for GHS ${amount}${note ? ` - ${note}` : ''}`);
        
        // Close the modal
        closeModal();
    };

    const handleSendMoney = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const formData = new FormData(e.currentTarget);
        const phone = formData.get('phone') as string;
        const amount = formData.get('amount') as string;
        const note = formData.get('note') as string;
        
        console.log('Sending money:', { phone, amount, note });
        alert(`GHS ${amount} sent to ${phone}${note ? ` - ${note}` : ''}`);
        closeModal();
    };

    const handleSendData = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const formData = new FormData(e.currentTarget);
        const phone = formData.get('phone') as string;
        const network = formData.get('network') as string;
        const dataBundle = formData.get('dataBundle') as string;
        const amount = formData.get('amount') as string;
        
        console.log('Sending data:', { phone, network, dataBundle, amount });
        alert(`${dataBundle} data bundle sent to ${phone} (${network}) for GHS ${amount}`);
        closeModal();
    };

    const handleSendCallCredit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const formData = new FormData(e.currentTarget);
        const phone = formData.get('phone') as string;
        const network = formData.get('network') as string;
        const amount = formData.get('amount') as string;
        
        console.log('Sending call credit:', { phone, network, amount });
        alert(`GHS ${amount} call credit sent to ${phone} (${network})`);
        closeModal();
    };

    const handleSendService = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const formData = new FormData(e.currentTarget);
        const phone = formData.get('phone') as string;
        const service = formData.get('service') as string;
        const amount = formData.get('amount') as string;
        const accountNumber = formData.get('accountNumber') as string;
        
        console.log('Sending service payment:', { phone, service, amount, accountNumber });
        alert(`GHS ${amount} paid for ${service}${accountNumber ? ` (Account: ${accountNumber})` : ''} to ${phone}`);
        closeModal();
    };

    // Split Bill Handlers
    const handleBillUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUrl = event.target?.result as string;
                setBillImage(imageUrl);
                processBillOCR(imageUrl);
            };
            reader.readAsDataURL(file);
        }
    };

    const processBillOCR = async (imageUrl: string) => {
        setIsProcessingOCR(true);
        // Simulate OCR processing
        setTimeout(() => {
            // Mock OCR results
            const mockItems: BillItem[] = [
                { id: '1', name: 'Jollof Rice', price: 25.00, quantity: 2, assignedTo: [] },
                { id: '2', name: 'Grilled Chicken', price: 35.00, quantity: 1, assignedTo: [] },
                { id: '3', name: 'Banku & Tilapia', price: 30.00, quantity: 1, assignedTo: [] },
                { id: '4', name: 'Soft Drinks', price: 5.00, quantity: 3, assignedTo: [] },
                { id: '5', name: 'Service Charge', price: 10.00, quantity: 1, assignedTo: [] },
            ];
            const mockTotal = mockItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            setBillItems(mockItems);
            setRestaurantName('Papaye Fast Foods');
            setTotalAmount(mockTotal);
            setIsProcessingOCR(false);
            setSplitBillStep('review');
        }, 2000);
    };

    const handleAddFriend = (phone: string, name: string) => {
        const newFriend: SplitBillFriend = {
            id: Date.now().toString(),
            name,
            phone,
            isInApp: Math.random() > 0.5, // Random for demo
            amountOwed: 0,
            paymentStatus: 'pending',
        };
        setSelectedFriends([...selectedFriends, newFriend]);
    };

    const calculateSplit = () => {
        if (splitMethod === 'equal') {
            const amountPerPerson = totalAmount / (selectedFriends.length + 1); // +1 for current user
            return selectedFriends.map(friend => ({ ...friend, amountOwed: amountPerPerson }));
        } else if (splitMethod === 'item-based') {
            // Calculate based on assigned items
            const friendAmounts: { [key: string]: number } = {};
            selectedFriends.forEach(friend => friendAmounts[friend.id] = 0);
            
            billItems.forEach(item => {
                const itemTotal = item.price * item.quantity;
                const perPerson = itemTotal / (item.assignedTo.length || 1);
                item.assignedTo.forEach(friendId => {
                    friendAmounts[friendId] = (friendAmounts[friendId] || 0) + perPerson;
                });
            });
            
            return selectedFriends.map(friend => ({
                ...friend,
                amountOwed: friendAmounts[friend.id] || 0
            }));
        }
        return selectedFriends;
    };

    const handleCreateSplitBill = () => {
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const friendsWithAmounts = calculateSplit();
        const splitBill: SplitBill = {
            id: Date.now().toString(),
            restaurant: restaurantName,
            totalAmount,
            items: billItems,
            friends: friendsWithAmounts,
            splitMethod,
            status: 'pending',
            createdAt: new Date().toISOString(),
            billImageUrl: billImage || undefined,
        };
        setCurrentSplitBill(splitBill);
        setSelectedFriends(friendsWithAmounts);
        setSplitBillStep('track');
        
        // Simulate sending payment requests
        console.log('Split bill created:', splitBill);
        alert('Payment requests sent to all friends!');
    };

    // Shopping Voucher Handlers
    const handleAddToCart = (product: Product) => {
        const existingItem = shoppingCart.find(item => item.product.id === product.id);
        if (existingItem) {
            setShoppingCart(shoppingCart.map(item =>
                item.product.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setShoppingCart([...shoppingCart, { product, quantity: 1 }]);
        }
    };

    const handleRemoveFromCart = (productId: string) => {
        setShoppingCart(shoppingCart.filter(item => item.product.id !== productId));
    };

    const handleUpdateQuantity = (productId: string, quantity: number) => {
        if (quantity <= 0) {
            handleRemoveFromCart(productId);
        } else {
            setShoppingCart(shoppingCart.map(item =>
                item.product.id === productId
                    ? { ...item, quantity }
                    : item
            ));
        }
    };

    const generateQRCode = (voucherCode: string): string => {
        // In a real app, this would generate an actual QR code
        // For now, return a data URL or use a QR code library
        return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(voucherCode)}`;
    };

    const handleCheckout = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (shoppingCart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        setShoppingStep('checkout');
    };

    const handlePayment = (paymentMethod: 'mobileMoney' | 'card') => {
        if (!checkKYCBeforeTransaction()) {
            return;
        }
        const totalAmount = shoppingCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        const merchant = merchants.find(m => m.id === selectedMerchant?.id);
        
        // Simulate payment processing
        setTimeout(() => {
            const voucherCode = `VOUCHER-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
            const qrCode = generateQRCode(voucherCode);
            
            const voucher: Voucher = {
                id: Date.now().toString(),
                code: voucherCode,
                qrCode,
                merchantId: merchant?.id || '',
                merchantName: merchant?.name || '',
                items: shoppingCart,
                totalAmount,
                recipientName,
                recipientPhone,
                senderName: user?.name || '',
                status: 'pending',
                createdAt: new Date().toISOString(),
            };
            
            setCurrentVoucher(voucher);
            setShoppingStep('voucher');
            
            // Simulate sending notification
            console.log('Voucher created:', voucher);
            alert(`Payment successful! Voucher sent to ${recipientName} (${recipientPhone})`);
        }, 1500);
    };

    // Transactions View Component
    const TransactionsView: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
        const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
        
        const filteredTransactions = filterStatus === 'all' 
            ? transactions 
            : transactions.filter(tx => tx.status === filterStatus);
        
        const statusCounts = {
            all: transactions.length,
            completed: transactions.filter(tx => tx.status === 'completed').length,
            pending: transactions.filter(tx => tx.status === 'pending').length,
            failed: transactions.filter(tx => tx.status === 'failed').length,
        };

                return (
            <div className="space-y-4">
                {/* Filter Tabs */}
                <div className="flex border-b overflow-x-auto">
                    <button
                        onClick={() => setFilterStatus('all')}
                        className={`px-4 py-2 font-semibold text-sm whitespace-nowrap transition-colors ${
                            filterStatus === 'all' 
                                ? 'border-b-2 border-gh-teal text-gh-teal' 
                                : 'text-gray-500 hover:text-gh-navy'
                        }`}
                    >
                        All ({statusCounts.all})
                    </button>
                    <button
                        onClick={() => setFilterStatus('completed')}
                        className={`px-4 py-2 font-semibold text-sm whitespace-nowrap transition-colors ${
                            filterStatus === 'completed' 
                                ? 'border-b-2 border-gh-teal text-gh-teal' 
                                : 'text-gray-500 hover:text-gh-navy'
                        }`}
                    >
                        Completed ({statusCounts.completed})
                    </button>
                    <button
                        onClick={() => setFilterStatus('pending')}
                        className={`px-4 py-2 font-semibold text-sm whitespace-nowrap transition-colors ${
                            filterStatus === 'pending' 
                                ? 'border-b-2 border-gh-teal text-gh-teal' 
                                : 'text-gray-500 hover:text-gh-navy'
                        }`}
                    >
                        Pending ({statusCounts.pending})
                    </button>
                    <button
                        onClick={() => setFilterStatus('failed')}
                        className={`px-4 py-2 font-semibold text-sm whitespace-nowrap transition-colors ${
                            filterStatus === 'failed' 
                                ? 'border-b-2 border-gh-teal text-gh-teal' 
                                : 'text-gray-500 hover:text-gh-navy'
                        }`}
                    >
                        Failed ({statusCounts.failed})
                    </button>
                </div>

                {/* Transactions List */}
                {filteredTransactions.length > 0 ? (
                    <div className="space-y-0 max-h-96 overflow-y-auto">
                        <ul>
                            {filteredTransactions.map(tx => (
                                <TransactionItem key={tx.id} transaction={tx} showStatus={true} />
                            ))}
                        </ul>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <p className="text-gray-500">No {filterStatus === 'all' ? '' : filterStatus} transactions found</p>
                    </div>
                )}
            </div>
        );
    };

    // Merchant Content Component
    const MerchantContent = () => {
        // If retail merchant is selected and we're in shopping flow, show shopping interface
        if(selectedMerchant && selectedMerchant.category === 'Retail' && shoppingStep !== 'category') {
            return <ShoppingVoucherContent />;
        }
        // If retail merchant selected but at category step, show shopping flow
        if(selectedMerchant && selectedMerchant.category === 'Retail') {
            setShoppingStep('products');
            return <ShoppingVoucherContent />;
        }
        
        // If no merchant selected, show category selection for shopping vouchers
        if(!selectedMerchant) {
            return <ShoppingVoucherContent />;
        }
        
        // Food Vendor Flow
        if(selectedMerchant.category === 'Food') {
            // Show menu or direct payment options
            if(merchantViewMode === null) {
                return (
                    <div className="space-y-4">
                        <div className="text-center">
                            <img src={selectedMerchant.logoUrl} alt={`${selectedMerchant.name} logo`} className="w-20 h-20 rounded-full mx-auto mb-4"/>
                            <h3 className="text-2xl font-bold text-gh-navy">{selectedMerchant.name}</h3>
                            <p className="text-gray-500 mb-4">{selectedMerchant.category}</p>
                        </div>
                        <div className="space-y-3">
                            <Button 
                                onClick={() => setMerchantViewMode('menu')} 
                                className="w-full"
                            >
                                View Menu
                            </Button>
                            <Button 
                                onClick={() => setMerchantViewMode('direct')} 
                                variant="secondary" 
                                className="w-full"
                            >
                                Pay Amount Directly
                            </Button>
                        </div>
                    </div>
                );
            }
            
            // Menu View
            if(merchantViewMode === 'menu') {
                const merchantMenu = menuItems.filter(item => item.merchantId === selectedMerchant.id);
                const menuCategories = [...new Set(merchantMenu.map(item => item.category))];
                
                return (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-gh-navy">{selectedMerchant.name}</h3>
                                <p className="text-sm text-gray-500">Menu</p>
                            </div>
                            <Button 
                                onClick={() => setMerchantViewMode(null)} 
                                variant="secondary"
                            >
                                Back
                            </Button>
                        </div>
                        
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                            {menuCategories.map(category => {
                                const categoryItems = merchantMenu.filter(item => item.category === category);
                                return (
                                    <div key={category}>
                                        <h4 className="font-semibold text-gh-navy mb-2">{category}</h4>
                                        <div className="space-y-2">
                                            {categoryItems.map(item => (
                                                <div key={item.id} className="flex items-center p-3 border border-gray-200 rounded-lg">
                                                    {item.imageUrl && (
                                                        <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-lg object-cover mr-3"/>
                                                    )}
                                                    <div className="flex-1">
                                                        <p className="font-semibold text-gh-navy">{item.name}</p>
                                                        <p className="text-xs text-gray-500">{item.description}</p>
                                                        <p className="text-sm font-bold text-gh-teal mt-1">GHS {item.price.toFixed(2)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        <Button 
                            onClick={() => setMerchantViewMode('direct')} 
                            className="w-full"
                        >
                            Pay Amount Directly
                        </Button>
                    </div>
                );
            }
            
            // Direct Payment for Food
            if(merchantViewMode === 'direct') {
                return (
                    <div className="space-y-4">
                        <div className="text-center">
                            <img src={selectedMerchant.logoUrl} alt={`${selectedMerchant.name} logo`} className="w-20 h-20 rounded-full mx-auto mb-4"/>
                            <h3 className="text-2xl font-bold text-gh-navy">{selectedMerchant.name}</h3>
                            <p className="text-gray-500 mb-4">Direct Payment</p>
                        </div>
                        <form 
                            className="space-y-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                const formData = new FormData(e.currentTarget);
                                const amount = formData.get('amount') as string;
                                console.log('Food payment:', { merchant: selectedMerchant.name, amount });
                                alert(`Payment of GHS ${amount} to ${selectedMerchant.name} processed!`);
                                closeModal();
                            }}
                        >
                            <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                            <div className="flex gap-2">
                                <Button 
                                    onClick={() => setMerchantViewMode('menu')} 
                                    variant="secondary" 
                                    className="flex-1"
                                >
                                    View Menu
                                </Button>
                                <Button type="submit" className="flex-1">Pay Now</Button>
                            </div>
                    </form>
                    </div>
                );
            }
        }
        
        // Transport (Filling Station) Flow
        if(selectedMerchant.category === 'Transport') {
                    return (
                <div className="space-y-4">
                    <div className="text-center">
                        <img src={selectedMerchant.logoUrl} alt={`${selectedMerchant.name} logo`} className="w-20 h-20 rounded-full mx-auto mb-4"/>
                        <h3 className="text-2xl font-bold text-gh-navy">{selectedMerchant.name}</h3>
                        <p className="text-gray-500 mb-4">Fuel Payment</p>
                    </div>
                    <form 
                        className="space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const amount = formData.get('amount') as string;
                            const reference = formData.get('reference') as string;
                            const attendant = formData.get('attendant') as string;
                            console.log('Filling station payment:', { merchant: selectedMerchant.name, amount, reference, attendant });
                            alert(`Payment of GHS ${amount} to ${selectedMerchant.name} processed!\nReference: ${reference}\nAttendant: ${attendant}`);
                            closeModal();
                        }}
                    >
                        <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                        <Input label="Reference Number" name="reference" placeholder="Enter reference number" required />
                        <Input label="Attendant Name" name="attendant" placeholder="Enter attendant name" required />
                        <Button type="submit" className="w-full">Pay Now</Button>
                    </form>
                </div>
            );
        }
        
        // Shopping/Utilities - Direct Payment
        if(selectedMerchant.category === 'Shopping' || selectedMerchant.category === 'Utilities') {
            return (
                <div className="space-y-4">
                        <div className="text-center">
                            <img src={selectedMerchant.logoUrl} alt={`${selectedMerchant.name} logo`} className="w-20 h-20 rounded-full mx-auto mb-4"/>
                            <h3 className="text-2xl font-bold text-gh-navy">{selectedMerchant.name}</h3>
                            <p className="text-gray-500 mb-4">{selectedMerchant.category}</p>
                    </div>
                    <form 
                        className="space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const amount = formData.get('amount') as string;
                            console.log('Merchant payment:', { merchant: selectedMerchant.name, amount });
                            alert(`Payment of GHS ${amount} to ${selectedMerchant.name} processed!`);
                            closeModal();
                        }}
                    >
                        <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                               <Button type="submit" className="w-full">Pay Now</Button>
                            </form>
                        </div>
                    );
                }
        
        return null;
    };

    // Shopping Voucher Content Component
    const ShoppingVoucherContent = () => {
        const merchantCategories = ['All', 'Food', 'Transport', 'Shopping', 'Utilities', 'Retail'];
        const retailMerchants = merchants.filter(m => m.category === 'Retail');
        const selectedMerchantProducts = selectedMerchant 
            ? products.filter(p => p.merchantId === selectedMerchant.id)
            : [];
        const cartTotal = shoppingCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

        // Step 1: Category Selection
        if (shoppingStep === 'category') {
                return (
                <div className="space-y-4">
                                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">Select Category</h3>
                        <p className="text-sm text-gray-500">Choose a merchant category to shop from</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {merchantCategories.map(category => (
                            <button
                                key={category}
                                onClick={() => {
                                    setSelectedCategory(category === 'All' ? null : category);
                                    setShoppingStep('merchant');
                                }}
                                className="p-4 border-2 border-gray-200 rounded-lg hover:border-gh-teal hover:bg-teal-50 transition-colors text-left"
                            >
                                <p className="font-semibold text-gh-navy">{category}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {category === 'All' 
                                        ? `${merchants.length} merchants`
                                        : `${merchants.filter(m => m.category === category).length} merchants`
                                    }
                                </p>
                            </button>
                        ))}
                    </div>
                </div>
            );
        }

        // Step 2: Merchant Selection
        if (shoppingStep === 'merchant') {
            const filteredMerchants = selectedCategory 
                ? merchants.filter(m => m.category === selectedCategory)
                : merchants;
            
            return (
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">
                            {selectedCategory ? `${selectedCategory} Merchants` : 'All Merchants'}
                        </h3>
                        <p className="text-sm text-gray-500">Select a merchant to shop from</p>
                    </div>
                    <ul className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredMerchants.map(merchant => (
                            <li
                                key={merchant.id}
                                onClick={() => {
                                    if (merchant.category === 'Retail') {
                                        setSelectedMerchant(merchant);
                                        setShoppingStep('products');
                                    } else {
                                        // For non-retail merchants, use the old payment flow
                                        handleMerchantClick(merchant);
                                    }
                                }}
                                className="flex items-center p-3 rounded-lg hover:bg-gray-100 cursor-pointer border border-gray-200"
                            >
                                <img src={merchant.logoUrl} alt={merchant.name} className="w-12 h-12 rounded-full mr-3"/>
                                <div className="flex-1">
                                    <p className="font-semibold text-gh-navy">{merchant.name}</p>
                                    <p className="text-sm text-gray-500">{merchant.category}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gh-teal">★ {merchant.rating}</p>
                                    {merchant.category === 'Retail' && (
                                        <p className="text-xs text-gray-500">Shop Now</p>
                                    )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    <Button onClick={() => setShoppingStep('category')} variant="secondary" className="w-full">Back</Button>
                    </div>
                );
        }

        // Step 3: Products Browsing
        if (shoppingStep === 'products' && selectedMerchant) {
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-gh-navy">{selectedMerchant.name}</h3>
                            <p className="text-sm text-gray-500">Browse products</p>
                        </div>
                        <div className="relative">
                            <button
                                onClick={() => setShoppingStep('cart')}
                                className="relative p-2 bg-gh-teal text-white rounded-full"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                {shoppingCart.length > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        {shoppingCart.reduce((sum, item) => sum + item.quantity, 0)}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                    
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {selectedMerchantProducts.length > 0 ? (
                            selectedMerchantProducts.map(product => (
                                <div key={product.id} className="flex items-center p-3 border border-gray-200 rounded-lg">
                                    <img src={product.imageUrl} alt={product.name} className="w-16 h-16 rounded-lg object-cover mr-3"/>
                                    <div className="flex-1">
                                        <p className="font-semibold text-gh-navy">{product.name}</p>
                                        <p className="text-xs text-gray-500">{product.description}</p>
                                        <p className="text-sm font-bold text-gh-teal mt-1">GHS {product.price.toFixed(2)}</p>
                                    </div>
                                    <Button
                                        onClick={() => handleAddToCart(product)}
                                        className="ml-2"
                                        disabled={!product.inStock}
                                    >
                                        Add
                                    </Button>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-gray-500">No products available</p>
                            </div>
                        )}
                    </div>
                    
                    <div className="flex gap-2">
                        <Button onClick={() => setShoppingStep('merchant')} variant="secondary" className="flex-1">Back</Button>
                        {shoppingCart.length > 0 && (
                            <Button onClick={() => setShoppingStep('cart')} className="flex-1">
                                View Cart ({shoppingCart.length})
                            </Button>
                        )}
                    </div>
                </div>
            );
        }

        // Step 4: Shopping Cart
        if (shoppingStep === 'cart') {
            return (
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">Shopping Cart</h3>
                        <p className="text-sm text-gray-500">Review your items</p>
                    </div>
                    
                    {shoppingCart.length > 0 ? (
                        <>
                            <div className="space-y-3 max-h-64 overflow-y-auto">
                                {shoppingCart.map(item => (
                                    <div key={item.product.id} className="flex items-center p-3 border border-gray-200 rounded-lg">
                                        <img src={item.product.imageUrl} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover mr-3"/>
                                        <div className="flex-1">
                                            <p className="font-semibold text-gh-navy text-sm">{item.product.name}</p>
                                            <p className="text-xs text-gray-500">GHS {item.product.price.toFixed(2)} each</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleUpdateQuantity(item.product.id, item.quantity - 1)}
                                                className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center"
                                            >
                                                <MinusIcon className="w-4 h-4" />
                                            </button>
                                            <span className="w-8 text-center font-semibold">{item.quantity}</span>
                                            <button
                                                onClick={() => handleUpdateQuantity(item.product.id, item.quantity + 1)}
                                                className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center"
                                            >
                                                <PlusIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="ml-3 text-right">
                                            <p className="font-bold text-gh-teal">GHS {(item.product.price * item.quantity).toFixed(2)}</p>
                                            <button
                                                onClick={() => handleRemoveFromCart(item.product.id)}
                                                className="text-xs text-red-500 hover:text-red-700"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="pt-3 border-t">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-lg font-bold text-gh-navy">Total</span>
                                    <span className="text-xl font-bold text-gh-teal">GHS {cartTotal.toFixed(2)}</span>
                                </div>
                                <Button onClick={() => setShoppingStep('checkout')} className="w-full">Proceed to Checkout</Button>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500 mb-4">Your cart is empty</p>
                            <Button onClick={() => setShoppingStep('products')} variant="secondary">Continue Shopping</Button>
                        </div>
                    )}
                    
                    <Button onClick={() => setShoppingStep('products')} variant="secondary" className="w-full">Back to Products</Button>
                </div>
            );
        }

        // Step 5: Checkout
        if (shoppingStep === 'checkout') {
            return (
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">Checkout</h3>
                        <p className="text-sm text-gray-500">Enter recipient details</p>
                    </div>
                    
                    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                        <Input
                            label="Recipient Full Name"
                            placeholder="Enter recipient's name"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            required
                        />
                        <Input
                            label="Recipient Contact Number"
                            placeholder="+233 XX XXX XXXX"
                            value={recipientPhone}
                            onChange={(e) => setRecipientPhone(e.target.value)}
                            required
                        />
                        
                        <div className="pt-3 border-t">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-lg font-bold text-gh-navy">Total Amount</span>
                                <span className="text-xl font-bold text-gh-teal">GHS {cartTotal.toFixed(2)}</span>
                            </div>
                            
                            <p className="text-sm font-semibold text-gray-700 mb-2">Payment Method:</p>
                            <div className="space-y-2">
                                <Button
                                    type="button"
                                    onClick={() => handlePayment('mobileMoney')}
                                    className="w-full"
                                    disabled={!recipientName || !recipientPhone}
                                >
                                    Pay with Mobile Money
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => handlePayment('card')}
                                    variant="secondary"
                                    className="w-full"
                                    disabled={!recipientName || !recipientPhone}
                                >
                                    Pay with Card
                                </Button>
                            </div>
                        </div>
                    </form>
                    
                    <Button onClick={() => setShoppingStep('cart')} variant="secondary" className="w-full">Back to Cart</Button>
                </div>
            );
        }

        // Step 6: Voucher Display
        if (shoppingStep === 'voucher' && currentVoucher) {
            return (
                <div className="space-y-4">
                    <div className="text-center">
                        <div className="inline-block p-4 bg-green-50 rounded-full mb-3">
                            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">Voucher Created!</h3>
                        <p className="text-sm text-gray-500">Voucher sent to {currentVoucher.recipientName}</p>
                    </div>
                    
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="text-center mb-4">
                            <img src={currentVoucher.qrCode} alt="Voucher QR Code" className="w-48 h-48 mx-auto border-2 border-gray-300 rounded-lg"/>
                        </div>
                        <div className="space-y-2 text-center">
                            <p className="text-sm text-gray-600">Voucher Code</p>
                            <p className="text-lg font-bold text-gh-navy font-mono">{currentVoucher.code}</p>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Merchant:</span>
                            <span className="text-sm font-semibold text-gh-navy">{currentVoucher.merchantName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Recipient:</span>
                            <span className="text-sm font-semibold text-gh-navy">{currentVoucher.recipientName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Total Amount:</span>
                            <span className="text-sm font-bold text-gh-teal">GHS {currentVoucher.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-700">
                            <strong>Instructions:</strong> The recipient has been notified via SMS/App. They can visit {currentVoucher.merchantName} and present this QR code to redeem the items.
                        </p>
                    </div>
                    
                    <Button onClick={closeModal} className="w-full">Done</Button>
                </div>
            );
        }

        return null;
    };

    // Split Bill Content Component
    const SplitBillContent = () => {
        const fileInputRef = useRef<HTMLInputElement>(null);
        const [newFriendPhone, setNewFriendPhone] = useState('');
        const [newFriendName, setNewFriendName] = useState('');
        const [manualRestaurantName, setManualRestaurantName] = useState('');
        const [manualTotalAmount, setManualTotalAmount] = useState('');

        // Step 1: Upload Bill or Enter Manually
        if (splitBillStep === 'upload') {
            return (
                <div className="space-y-4">
                    <div className="text-center">
                        <h3 className="text-lg font-bold text-gh-navy mb-2">Split Bill</h3>
                        <p className="text-sm text-gray-600">Scan your bill or enter the amount manually</p>
                    </div>

                    {/* Toggle between Scan and Manual Entry */}
                    <div className="flex border-b mb-4">
                        <button 
                            onClick={() => setIsManualEntry(false)} 
                            className={`flex-1 py-2 font-semibold transition-colors ${!isManualEntry ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}
                        >
                            Scan Bill
                        </button>
                        <button 
                            onClick={() => setIsManualEntry(true)} 
                            className={`flex-1 py-2 font-semibold transition-colors ${isManualEntry ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}
                        >
                            Enter Manually
                        </button>
                    </div>

                    {!isManualEntry ? (
                        // Scan/Upload Bill Option
                        <>
                            {billImage ? (
                                <div className="space-y-4">
                                    <img src={billImage} alt="Bill" className="w-full rounded-lg border-2 border-gray-200" />
                                    <div className="flex gap-2">
                                        <Button onClick={() => setBillImage(null)} variant="secondary" className="flex-1">Retake</Button>
                                        <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="flex-1">Change</Button>
                                    </div>
                                </div>
                            ) : (
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-gh-teal rounded-lg p-8 text-center cursor-pointer hover:bg-teal-50 transition-colors"
                                >
                                    <QrCodeIcon className="w-12 h-12 mx-auto mb-3 text-gh-teal" />
                                    <p className="font-semibold text-gh-navy mb-1">Tap to Scan or Upload</p>
                                    <p className="text-sm text-gray-500">Take a photo of your bill</p>
                                </div>
                            )}
                            
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleBillUpload}
                                className="hidden"
                            />
                            
                            {isProcessingOCR && (
                                <div className="text-center py-4">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gh-teal mb-2"></div>
                                    <p className="text-sm text-gray-600">Processing bill with OCR...</p>
                                </div>
                            )}
                        </>
                    ) : (
                        // Manual Entry Option
                        <form 
                            className="space-y-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (manualRestaurantName && manualTotalAmount) {
                                    setRestaurantName(manualRestaurantName);
                                    setTotalAmount(parseFloat(manualTotalAmount));
                                    setBillItems([]); // No items for manual entry
                                    setSplitBillStep('friends'); // Skip review step
                                }
                            }}
                        >
                            <Input 
                                label="Restaurant/Place Name" 
                                placeholder="e.g. Papaye Fast Foods"
                                value={manualRestaurantName}
                                onChange={(e) => setManualRestaurantName(e.target.value)}
                                required
                            />
                            <Input 
                                label="Total Amount (GHS)" 
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="0.00"
                                value={manualTotalAmount}
                                onChange={(e) => setManualTotalAmount(e.target.value)}
                                required
                            />
                            <Button type="submit" className="w-full">Continue</Button>
                        </form>
                    )}
                </div>
            );
        }

        // Step 2: Review Items (only shown if items were scanned)
        if (splitBillStep === 'review') {
            return (
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">{restaurantName}</h3>
                        <p className="text-sm text-gray-500">Review and edit bill items</p>
                    </div>
                    
                    {billItems.length > 0 ? (
                        <>
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                {billItems.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                        <div className="flex-1">
                                            <p className="font-semibold text-gh-navy">{item.name}</p>
                                            <p className="text-sm text-gray-500">Qty: {item.quantity} × GHS {item.price.toFixed(2)}</p>
                                        </div>
                                        <p className="font-bold text-gh-teal">GHS {(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="flex justify-between items-center pt-3 border-t">
                                <span className="text-lg font-bold text-gh-navy">Total</span>
                                <span className="text-xl font-bold text-gh-teal">GHS {totalAmount.toFixed(2)}</span>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-4">
                            <p className="text-gray-500">No items to review</p>
                            <div className="flex justify-between items-center pt-3 border-t mt-4">
                                <span className="text-lg font-bold text-gh-navy">Total</span>
                                <span className="text-xl font-bold text-gh-teal">GHS {totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    )}
                    
                    <Button onClick={() => setSplitBillStep('friends')} className="w-full">Continue</Button>
                </div>
            );
        }

        // Step 3: Select Friends
        if (splitBillStep === 'friends') {
            return (
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">Add Friends</h3>
                        <p className="text-sm text-gray-500">Select friends to split the bill with</p>
                    </div>
                    
                    <div className="flex gap-2 items-end">
                        <div className="flex-1">
                            <Input 
                                label="Phone Number" 
                                placeholder="+233 XX XXX XXXX" 
                                value={newFriendPhone}
                                onChange={(e) => setNewFriendPhone(e.target.value)}
                            />
                        </div>
                        <div className="flex-1">
                            <Input 
                                label="Name (Optional)" 
                                placeholder="Friend's name" 
                                value={newFriendName}
                                onChange={(e) => setNewFriendName(e.target.value)}
                            />
                        </div>
                        <Button 
                            onClick={() => {
                                if (newFriendPhone) {
                                    handleAddFriend(newFriendPhone, newFriendName || newFriendPhone);
                                    setNewFriendPhone('');
                                    setNewFriendName('');
                                }
                            }}
                        >
                            Add
                        </Button>
                    </div>
                    
                    {selectedFriends.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-sm font-semibold text-gray-700">Friends ({selectedFriends.length})</p>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                                {selectedFriends.map((friend) => (
                                    <div key={friend.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-semibold text-gh-navy">{friend.name}</p>
                                            <p className="text-sm text-gray-500">{friend.phone}</p>
                                        </div>
                                        <button
                                            onClick={() => setSelectedFriends(selectedFriends.filter(f => f.id !== friend.id))}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            <MinusIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <div className="pt-3 border-t">
                        <p className="text-sm text-gray-600 mb-3">Share link for friends without the app:</p>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <Input 
                                    label="Share Link" 
                                    value={`https://letspay.app/split/${Date.now()}`}
                                    readOnly
                                />
                            </div>
                            <Button variant="secondary" onClick={() => {
                                navigator.clipboard.writeText(`https://letspay.app/split/${Date.now()}`);
                                alert('Link copied!');
                            }}>
                                Copy
                            </Button>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <Button onClick={() => setSplitBillStep('review')} variant="secondary" className="flex-1">Back</Button>
                        <Button 
                            onClick={() => setSplitBillStep('split')} 
                            className="flex-1"
                            disabled={selectedFriends.length === 0}
                        >
                            Continue
                        </Button>
                    </div>
                </div>
            );
        }

        // Step 4: Choose Split Method
        if (splitBillStep === 'split') {
            const friendsWithAmounts = calculateSplit();
            const hasItems = billItems.length > 0;
            
            // Auto-select equal split if no items (manual entry)
            if (!hasItems && splitMethod !== 'equal') {
                // Use setTimeout to avoid state update during render
                setTimeout(() => setSplitMethod('equal'), 0);
            }
            
            return (
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-bold text-gh-navy mb-1">How to Split?</h3>
                        <p className="text-sm text-gray-500">Choose how to divide the bill</p>
                    </div>
                    
                    <div className="space-y-3">
                        <button
                            onClick={() => setSplitMethod('equal')}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
                                splitMethod === 'equal' ? 'border-gh-teal bg-teal-50' : 'border-gray-200 hover:border-gh-teal'
                            }`}
                        >
                            <p className="font-semibold text-gh-navy">Equal Split</p>
                            <p className="text-sm text-gray-500">Divide equally among all people</p>
                        </button>
                        
                        <button
                            onClick={() => hasItems && setSplitMethod('item-based')}
                            disabled={!hasItems}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
                                !hasItems 
                                    ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                                    : splitMethod === 'item-based' 
                                        ? 'border-gh-teal bg-teal-50' 
                                        : 'border-gray-200 hover:border-gh-teal'
                            }`}
                        >
                            <p className="font-semibold text-gh-navy">Item-Based Split</p>
                            <p className="text-sm text-gray-500">
                                {hasItems ? 'Assign items to specific people' : 'Requires scanned bill with items'}
                            </p>
                        </button>
                    </div>
                    
                    {!hasItems && (
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-700">
                                <strong>Note:</strong> Item-based split is only available when you scan a bill with itemized details. For manual entry, equal split is used.
                            </p>
                        </div>
                    )}
                    
                    {splitMethod === 'item-based' && (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            <p className="text-sm font-semibold text-gray-700">Assign Items:</p>
                            {billItems.map((item) => (
                                <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                                    <p className="font-semibold text-gh-navy mb-2">{item.name} - GHS {(item.price * item.quantity).toFixed(2)}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedFriends.map((friend) => (
                                            <button
                                                key={friend.id}
                                                onClick={() => {
                                                    const updatedItems = billItems.map(i => 
                                                        i.id === item.id 
                                                            ? { ...i, assignedTo: i.assignedTo.includes(friend.id) 
                                                                ? i.assignedTo.filter(id => id !== friend.id)
                                                                : [...i.assignedTo, friend.id]
                                                            }
                                                            : i
                                                    );
                                                    setBillItems(updatedItems);
                                                }}
                                                className={`px-3 py-1 rounded-full text-sm ${
                                                    item.assignedTo.includes(friend.id)
                                                        ? 'bg-gh-teal text-white'
                                                        : 'bg-white border border-gray-300 text-gray-700'
                                                }`}
                                            >
                                                {friend.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    <div className="pt-3 border-t space-y-2">
                        <p className="text-sm font-semibold text-gray-700">Split Summary:</p>
                        {friendsWithAmounts.map((friend) => (
                            <div key={friend.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                <span className="text-sm text-gh-navy">{friend.name}</span>
                                <span className="font-semibold text-gh-teal">GHS {friend.amountOwed.toFixed(2)}</span>
                            </div>
                        ))}
                        <div className="flex justify-between items-center pt-2 border-t">
                            <span className="font-bold text-gh-navy">You</span>
                            <span className="font-bold text-gh-teal">GHS {(totalAmount - friendsWithAmounts.reduce((sum, f) => sum + f.amountOwed, 0)).toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <Button onClick={() => setSplitBillStep('friends')} variant="secondary" className="flex-1">Back</Button>
                        <Button onClick={handleCreateSplitBill} className="flex-1">Create Split Bill</Button>
                    </div>
                </div>
            );
        }

        // Step 5: Track Payments
        if (splitBillStep === 'track' && currentSplitBill) {
            const allPaid = currentSplitBill.friends.every(f => f.paymentStatus === 'paid');
            const paidCount = currentSplitBill.friends.filter(f => f.paymentStatus === 'paid').length;
            
            return (
                <div className="space-y-4">
                    <div className="text-center">
                        <h3 className="text-lg font-bold text-gh-navy mb-1">{currentSplitBill.restaurant}</h3>
                        <p className="text-sm text-gray-500">Total: GHS {currentSplitBill.totalAmount.toFixed(2)}</p>
                    </div>
                    
                    <div className={`p-4 rounded-lg ${allPaid ? 'bg-green-50 border-2 border-green-200' : 'bg-blue-50 border-2 border-blue-200'}`}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-gh-navy">Payment Status</span>
                            <span className={`font-bold ${allPaid ? 'text-green-600' : 'text-blue-600'}`}>
                                {paidCount}/{currentSplitBill.friends.length} Paid
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                                className={`h-2 rounded-full transition-all ${allPaid ? 'bg-green-500' : 'bg-blue-500'}`}
                                style={{ width: `${(paidCount / currentSplitBill.friends.length) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <p className="text-sm font-semibold text-gray-700">Payment Status:</p>
                        {currentSplitBill.friends.map((friend) => (
                            <div key={friend.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                    <p className="font-semibold text-gh-navy">{friend.name}</p>
                                    <p className="text-sm text-gray-500">{friend.phone}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-gh-teal">GHS {friend.amountOwed.toFixed(2)}</p>
                                    <span className={`text-xs px-2 py-1 rounded-full ${
                                        friend.paymentStatus === 'paid' 
                                            ? 'bg-green-100 text-green-700' 
                                            : friend.paymentStatus === 'overdue'
                                            ? 'bg-red-100 text-red-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {friend.paymentStatus === 'paid' ? '✓ Paid' : friend.paymentStatus === 'overdue' ? 'Overdue' : 'Pending'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {allPaid && (
                        <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg text-center">
                            <p className="font-bold text-green-700 mb-1">🎉 All Payments Received!</p>
                            <p className="text-sm text-green-600">The bill has been fully paid by all parties.</p>
                        </div>
                    )}
                    
                    <Button onClick={closeModal} className="w-full" variant={allPaid ? 'primary' : 'secondary'}>
                        {allPaid ? 'Done' : 'Close'}
                    </Button>
                </div>
            );
        }

        return null;
    };

    const renderModalContent = () => {
        switch (activeModal) {
            case 'send':
                return (
                    <div>
                        {/* Tabs */}
                        <div className="flex border-b mb-4">
                            <button 
                                onClick={() => setSendType('money')} 
                                className={`flex-1 py-2 font-semibold transition-colors ${sendType === 'money' ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}
                            >
                                Money
                            </button>
                            <button 
                                onClick={() => setSendType('data')} 
                                className={`flex-1 py-2 font-semibold transition-colors ${sendType === 'data' ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}
                            >
                                Data
                            </button>
                            <button 
                                onClick={() => setSendType('callCredit')} 
                                className={`flex-1 py-2 font-semibold transition-colors ${sendType === 'callCredit' ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}
                            >
                                Call Credit
                            </button>
                            <button 
                                onClick={() => setSendType('services')} 
                                className={`flex-1 py-2 font-semibold transition-colors ${sendType === 'services' ? 'border-b-2 border-gh-teal text-gh-teal' : 'text-gray-500 hover:text-gh-navy'}`}
                            >
                                Services
                            </button>
                        </div>

                        {/* Money Form */}
                        {sendType === 'money' && (
                            <form className="space-y-4" onSubmit={handleSendMoney}>
                                <Input label="Recipient's Phone or Tag" name="phone" placeholder="+233 XX XXX XXXX" required />
                                <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                                <Input label="Note (Optional)" name="note" placeholder="For lunch" />
                                <Button type="submit" className="w-full">Send Money</Button>
                            </form>
                        )}

                        {/* Data Form */}
                        {sendType === 'data' && (
                            <form className="space-y-4" onSubmit={handleSendData}>
                                <Input label="Recipient's Phone Number" name="phone" placeholder="+233 XX XXX XXXX" required />
                                <div className="w-full">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Network Provider</label>
                                    <select 
                                        name="network" 
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition"
                                        required
                                    >
                                        <option value="">Select Network</option>
                                        <option value="MTN">MTN</option>
                                        <option value="Vodafone">Vodafone</option>
                                        <option value="AirtelTigo">AirtelTigo</option>
                                    </select>
                                </div>
                                <div className="w-full">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Data Bundle</label>
                                    <select 
                                        name="dataBundle" 
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition"
                                        required
                                    >
                                        <option value="">Select Bundle</option>
                                        <option value="500MB - 1 Day">500MB - 1 Day (GHS 2.00)</option>
                                        <option value="1GB - 3 Days">1GB - 3 Days (GHS 5.00)</option>
                                        <option value="2GB - 7 Days">2GB - 7 Days (GHS 10.00)</option>
                                        <option value="5GB - 30 Days">5GB - 30 Days (GHS 25.00)</option>
                                        <option value="10GB - 30 Days">10GB - 30 Days (GHS 45.00)</option>
                                    </select>
                                </div>
                                <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                                <Button type="submit" className="w-full">Buy Data</Button>
                            </form>
                        )}

                        {/* Call Credit Form */}
                        {sendType === 'callCredit' && (
                            <form className="space-y-4" onSubmit={handleSendCallCredit}>
                                <Input label="Recipient's Phone Number" name="phone" placeholder="+233 XX XXX XXXX" required />
                                <div className="w-full">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Network Provider</label>
                                    <select 
                                        name="network" 
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition"
                                        required
                                    >
                                        <option value="">Select Network</option>
                                        <option value="MTN">MTN</option>
                                        <option value="Vodafone">Vodafone</option>
                                        <option value="AirtelTigo">AirtelTigo</option>
                                    </select>
                                </div>
                                <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                                <Button type="submit" className="w-full">Top Up Call Credit</Button>
                            </form>
                        )}

                        {/* Services Form */}
                        {sendType === 'services' && (
                            <form className="space-y-4" onSubmit={handleSendService}>
                                <Input label="Recipient's Phone Number" name="phone" placeholder="+233 XX XXX XXXX" required />
                                <div className="w-full">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
                                    <select 
                                        name="service" 
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition"
                                        required
                                    >
                                        <option value="">Select Service</option>
                                        <option value="ECG Prepaid">ECG Prepaid (Electricity)</option>
                                        <option value="Ghana Water">Ghana Water</option>
                                        <option value="DSTV">DSTV</option>
                                        <option value="GOtv">GOtv</option>
                                        <option value="DSTV Mobile">DSTV Mobile</option>
                                        <option value="School Fees">School Fees</option>
                                        <option value="Internet Bill">Internet Bill</option>
                                    </select>
                                </div>
                                <Input label="Account/Meter Number" name="accountNumber" placeholder="Enter account or meter number" required />
                                <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                                <Button type="submit" className="w-full">Pay for Service</Button>
                            </form>
                        )}
                    </div>
                );
            case 'request':
                return (
                    <form className="space-y-4" onSubmit={handleRequestMoney}>
                        <Input label="Request From (Phone or Tag)" name="phone" placeholder="+233 XX XXX XXXX" required />
                        <Input label="Amount (GHS)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                        <Input label="Note (Optional)" name="note" placeholder="Please send money for..." />
                        <Button type="submit" className="w-full">Request Money</Button>
                    </form>
                );
            case 'scan':
                return <QrModalContent user={user} />;
             case 'merchant':
                return <MerchantContent />;
            case 'profile':
                return (
                    <div className="space-y-4">
                        <div className="text-center">
                            <img src={user.avatarUrl} alt="User Avatar" className="w-24 h-24 rounded-full mx-auto mb-2 border-4 border-gh-teal" />
                            <h3 className="text-xl font-bold text-gh-navy">{user.name}</h3>
                            <p className="text-gray-500">{user.phone}</p>
                        </div>
                        <div className={`flex justify-between items-center p-3 rounded-lg ${
                            user.kycStatus === 'Verified' 
                                ? 'bg-green-100' 
                                : user.kycStatus === 'Pending'
                                ? 'bg-yellow-100'
                                : 'bg-red-100'
                        }`}>
                            <span className={`font-semibold ${
                                user.kycStatus === 'Verified' 
                                    ? 'text-green-800' 
                                    : user.kycStatus === 'Pending'
                                    ? 'text-yellow-800'
                                    : 'text-red-800'
                            }`}>KYC Status</span>
                            <span className={`font-bold ${
                                user.kycStatus === 'Verified' 
                                    ? 'text-green-800' 
                                    : user.kycStatus === 'Pending'
                                    ? 'text-yellow-800'
                                    : 'text-red-800'
                            }`}>{user.kycStatus}</span>
                        </div>
                        {user.kycStatus !== 'Verified' && (
                            <Button
                                onClick={() => {
                                    closeModal();
                                    setAppScreen('kyc');
                                }}
                                className="w-full"
                            >
                                {user.kycStatus === 'Unverified' ? 'Complete KYC Verification' : 'View KYC Status'}
                            </Button>
                        )}
                        <Button variant="secondary" className="w-full">Edit Profile</Button>
                        <Button variant="secondary" className="w-full">Security Settings</Button>
                        <Button 
                            variant="secondary" 
                            className="w-full"
                            onClick={() => {
                                setIsAuthenticated(false);
                                setUser(null);
                                setAppScreen('login');
                                closeModal();
                            }}
                        >
                            Logout
                        </Button>
                    </div>
                );
            case 'split':
                return <SplitBillContent />;
            case 'transactions':
                return <TransactionsView transactions={transactions} />;
            default:
                return <p>Coming soon!</p>;
        }
    }

    const getModalTitle = () => {
        switch(activeModal) {
            case 'send': 
                if (sendType === 'money') return 'Send Money';
                if (sendType === 'data') return 'Buy Data';
                if (sendType === 'callCredit') return 'Top Up Call Credit';
                if (sendType === 'services') return 'Pay for Services';
                return 'Send';
            case 'request': return 'Request Money';
            case 'split': return 'Split Bill';
            case 'addFunds': return 'Add Funds';
            case 'withdraw': return 'Withdraw';
            case 'merchant': 
                if (selectedMerchant && selectedMerchant.category === 'Retail') {
                    if (shoppingStep === 'category') return 'Shop Vouchers';
                    if (shoppingStep === 'merchant') return 'Select Merchant';
                    if (shoppingStep === 'products') return selectedMerchant.name;
                    if (shoppingStep === 'cart') return 'Shopping Cart';
                    if (shoppingStep === 'checkout') return 'Checkout';
                    if (shoppingStep === 'voucher') return 'Voucher Created';
                }
                if (selectedMerchant && selectedMerchant.category === 'Food') {
                    if (merchantViewMode === 'menu') return `${selectedMerchant.name} - Menu`;
                    if (merchantViewMode === 'direct') return `${selectedMerchant.name} - Payment`;
                    return selectedMerchant.name;
                }
                if (selectedMerchant && selectedMerchant.category === 'Transport') {
                    return `${selectedMerchant.name} - Fuel Payment`;
                }
                return selectedMerchant ? selectedMerchant.name : "Shop Vouchers";
            case 'profile': return 'My Profile';
            case 'scan': return 'Scan & Pay';
            case 'transactions': return 'All Transactions';
            default: return '';
        }
    }

    // Logo Component
    const LetsPayLogo: React.FC<{ size?: 'small' | 'medium' | 'large' }> = ({ size = 'medium' }) => {
        const sizeClasses = {
            small: 'w-12 h-12',
            medium: 'w-16 h-16',
            large: 'w-24 h-24'
        };
        
        return (
            <div className={`${sizeClasses[size]} relative`}>
                {/* Orange Speech Bubble */}
                <svg viewBox="0 0 100 120" className="w-full h-full">
                    {/* Main rounded bubble */}
                    <ellipse cx="50" cy="40" rx="35" ry="30" fill="#FF6B35" />
                    {/* Tail/pointer */}
                    <path
                        d="M 65 65 L 75 85 L 55 70 Z"
                        fill="#FF6B35"
                    />
                    {/* Currency Symbol (P with horizontal line) - positioned in center of bubble */}
                    <text
                        x="50"
                        y="48"
                        fontSize="32"
                        fontWeight="bold"
                        fill="white"
                        textAnchor="middle"
                        fontFamily="Arial, sans-serif"
                        dominantBaseline="middle"
                    >
                        ₽
                    </text>
                </svg>
            </div>
        );
    };

    // Screen Components
    const SplashScreen = () => {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center">
                <div className="text-center">
                    <div className="mb-8">
                        <div className="flex items-center justify-center mb-6">
                            <LetsPayLogo size="large" />
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-2">Let's Pay</h1>
                        <p className="text-teal-300 text-lg">Fast. Secure. Borderless.</p>
                    </div>
                    <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gh-teal"></div>
                    </div>
                </div>
            </div>
        );
    };

    const OnboardingScreen = () => {
        const [currentStep, setCurrentStep] = useState(0);
        const onboardingSteps = [
            {
                title: 'Send & Receive Money',
                description: 'Transfer money instantly to friends and family. Request payments with ease.',
                icon: '💰',
                image: '/images/onboarding/onboarding-1.jpeg',
            },
            {
                title: 'Pay Merchants Anywhere',
                description: 'Pay merchants fast and simple. Scan QR codes or pay directly at partner stores.',
                icon: '🛒',
                image: '/images/onboarding/onboarding-2.jpg',
            },
            {
                title: 'Split Bills Easily',
                description: 'Split restaurant bills with friends. No stress, no math—we handle it all.',
                icon: '🍽️',
                image: '/images/onboarding/onboarding-3.jpeg',
            },
            {
                title: 'Fast. Secure. Borderless.',
                description: 'Bank-level security with instant transactions. Your money is safe with us.',
                icon: '🔒',
                image: '/images/onboarding/onboarding-3.jpeg', // Reuse step 3 image or you can add onboarding-4.jpg later
            },
        ];

        const handleNext = () => {
            if (currentStep < onboardingSteps.length - 1) {
                setCurrentStep(currentStep + 1);
            } else {
                localStorage.setItem('hasCompletedOnboarding', 'true');
                setAppScreen('login');
            }
        };

        const handleSkip = () => {
            localStorage.setItem('hasCompletedOnboarding', 'true');
            setAppScreen('login');
        };

        return (
            <div 
                className="fixed inset-0 w-full h-full flex flex-col"
                style={{
                    backgroundImage: `url(${onboardingSteps[currentStep].image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                }}
            >
                {/* Dark overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60 z-0"></div>
                
                {/* Content */}
                <div className="relative z-10 flex flex-col w-full h-full min-h-screen">
                    {/* Logo and Branding at Top */}
                    <div className="pt-12 pb-8 px-6 text-center">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <LetsPayLogo size="large" />
                            <div className="text-left">
                                <h1 className="text-3xl font-bold text-white drop-shadow-lg">Let's Pay</h1>
                                <p className="text-teal-200 text-sm drop-shadow-md">Fast. Secure. Borderless.</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 flex items-center justify-center p-6">
                        <div className="text-center max-w-md">
                            {currentStep !== 0 && <div className="text-6xl mb-6 drop-shadow-lg">{onboardingSteps[currentStep].icon}</div>}
                            <h2 className="text-3xl font-bold text-white mb-4 drop-shadow-lg">{onboardingSteps[currentStep].title}</h2>
                            <p className="text-teal-100 text-lg mb-8 leading-relaxed drop-shadow-md">{onboardingSteps[currentStep].description}</p>
                            
                            {/* Progress Indicators */}
                            <div className="flex justify-center gap-2 mb-8">
                                {onboardingSteps.map((_, index) => (
                                    <div
                                        key={index}
                                        className={`h-2 rounded-full transition-all ${
                                            index === currentStep ? 'bg-gh-teal w-8 shadow-lg' : 'bg-white/50 w-2'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-6 space-y-3 relative z-10">
                        <Button onClick={handleNext} className="w-full shadow-lg">
                            {currentStep === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}
                        </Button>
                        {currentStep < onboardingSteps.length - 1 && (
                            <Button onClick={handleSkip} variant="secondary" className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30">
                                Skip
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const LoginScreen = () => {
        const [phone, setPhone] = useState('');
        const [pin, setPin] = useState('');
        const [isLoading, setIsLoading] = useState(false);
        const [showPin, setShowPin] = useState(false);

        const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setIsLoading(true);
            
            // Simulate login
            setTimeout(() => {
                setIsLoading(false);
                // Create user with Unverified KYC status for new users
                const loggedInUser: User = {
                    ...MOCK_USER,
                    kycStatus: 'Unverified' // Default to unverified - KYC is optional
                };
                setUser(loggedInUser);
                setIsAuthenticated(true);
                // Skip KYC screen - go directly to main app
                setAppScreen('main');
            }, 1500);
        };

        return (
            <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <div className="flex items-center justify-center gap-3 mb-6">
                            <LetsPayLogo size="large" />
                            <div className="text-left">
                                <h1 className="text-3xl font-bold text-white">Let's Pay</h1>
                                <p className="text-teal-200 text-sm">Fast. Secure. Borderless.</p>
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                        <p className="text-teal-200">Sign in to your account</p>
                    </div>
                    
                    <Card className="bg-white/95 backdrop-blur">
                        <form onSubmit={handleLogin} className="space-y-4">
                            <Input
                                label="Phone Number"
                                type="tel"
                                placeholder="+233 XX XXX XXXX"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                            <div>
                                <Input
                                    label="PIN"
                                    type={showPin ? 'text' : 'password'}
                                    placeholder="Enter your 4-digit PIN"
                                    value={pin}
                                    onChange={(e) => setPin(e.target.value)}
                                    maxLength={4}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPin(!showPin)}
                                    className="text-sm text-gh-teal mt-1 float-right"
                                >
                                    {showPin ? 'Hide' : 'Show'} PIN
                                </button>
                            </div>
                            
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Signing in...' : 'Sign In'}
                            </Button>
                            
                            <div className="text-center">
                                <button type="button" className="text-sm text-gh-teal">
                                    Forgot PIN?
                                </button>
                            </div>
                        </form>
                    </Card>
                    
                    <div className="text-center mt-6">
                        <p className="text-teal-200 text-sm">
                            Don't have an account?{' '}
                            <button 
                                type="button"
                                onClick={() => setAppScreen('signup')}
                                className="text-gh-teal font-semibold hover:underline"
                            >
                                Sign Up
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    const SignupScreen = () => {
        const [fullName, setFullName] = useState('');
        const [phone, setPhone] = useState('');
        const [email, setEmail] = useState('');
        const [pin, setPin] = useState('');
        const [confirmPin, setConfirmPin] = useState('');
        const [isLoading, setIsLoading] = useState(false);
        const [showPin, setShowPin] = useState(false);
        const [showConfirmPin, setShowConfirmPin] = useState(false);
        const [error, setError] = useState('');
        const [verificationMethod, setVerificationMethod] = useState<'phone' | 'email'>('phone');

        const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setError('');

            // Validation
            if (pin.length !== 4) {
                setError('PIN must be 4 digits');
                return;
            }

            if (pin !== confirmPin) {
                setError('PINs do not match');
                return;
            }

            if (phone.length < 10) {
                setError('Please enter a valid phone number');
                return;
            }

            if (verificationMethod === 'email' && !email) {
                setError('Please enter your email address');
                return;
            }

            if (verificationMethod === 'email' && !email.includes('@')) {
                setError('Please enter a valid email address');
                return;
            }

            setIsLoading(true);
            
            // Save signup data and send verification code
            setTimeout(() => {
                setIsLoading(false);
                // Store signup data temporarily
                setPendingSignupData({
                    fullName,
                    phone,
                    email: verificationMethod === 'email' ? email : undefined,
                    pin
                });
                // Generate and store verification code (in real app, this would be sent via SMS/Email)
                const code = Math.floor(100000 + Math.random() * 900000).toString();
                setVerificationCode(code);
                
                // Simulate sending verification code
                if (verificationMethod === 'phone') {
                    alert(`Verification code sent to ${phone}: ${code}\n\n(In production, this would be sent via SMS)`);
                } else {
                    alert(`Verification code sent to ${email}: ${code}\n\n(In production, this would be sent via Email)`);
                }
                
                // Navigate to verification screen
                setAppScreen('verification');
            }, 1500);
        };

        return (
            <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <div className="flex items-center justify-center gap-3 mb-6">
                            <LetsPayLogo size="large" />
                            <div className="text-left">
                                <h1 className="text-3xl font-bold text-white">Let's Pay</h1>
                                <p className="text-teal-200 text-sm">Fast. Secure. Borderless.</p>
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Create Account</h2>
                        <p className="text-teal-200">Join Let's Pay today</p>
                    </div>
                    
                    <Card className="bg-white/95 backdrop-blur">
                        <form onSubmit={handleSignup} className="space-y-4">
                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                                    {error}
                                </div>
                            )}

                            <Input
                                label="Full Name"
                                type="text"
                                placeholder="Enter your full name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                            
                            <Input
                                label="Phone Number"
                                type="tel"
                                placeholder="+233 XX XXX XXXX"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Verification Method
                                </label>
                                <div className="flex gap-4">
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="verificationMethod"
                                            value="phone"
                                            checked={verificationMethod === 'phone'}
                                            onChange={() => setVerificationMethod('phone')}
                                            className="mr-2"
                                        />
                                        <span className="text-sm">Phone (SMS)</span>
                                    </label>
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="verificationMethod"
                                            value="email"
                                            checked={verificationMethod === 'email'}
                                            onChange={() => setVerificationMethod('email')}
                                            className="mr-2"
                                        />
                                        <span className="text-sm">Email</span>
                                    </label>
                                </div>
                            </div>

                            {verificationMethod === 'email' && (
                                <Input
                                    label="Email Address"
                                    type="email"
                                    placeholder="your.email@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required={verificationMethod === 'email'}
                                />
                            )}
                            
                            <div>
                                <Input
                                    label="Create PIN"
                                    type={showPin ? 'text' : 'password'}
                                    placeholder="Enter 4-digit PIN"
                                    value={pin}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                        setPin(value);
                                    }}
                                    maxLength={4}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPin(!showPin)}
                                    className="text-sm text-gh-teal mt-1 float-right"
                                >
                                    {showPin ? 'Hide' : 'Show'} PIN
                                </button>
                            </div>

                            <div>
                                <Input
                                    label="Confirm PIN"
                                    type={showConfirmPin ? 'text' : 'password'}
                                    placeholder="Confirm your 4-digit PIN"
                                    value={confirmPin}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                        setConfirmPin(value);
                                    }}
                                    maxLength={4}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPin(!showConfirmPin)}
                                    className="text-sm text-gh-teal mt-1 float-right"
                                >
                                    {showConfirmPin ? 'Hide' : 'Show'} PIN
                                </button>
                            </div>
                            
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Creating Account...' : 'Sign Up'}
                            </Button>
                            
                            <div className="text-xs text-gray-600 text-center">
                                By signing up, you agree to our Terms of Service and Privacy Policy
                            </div>
                        </form>
                    </Card>
                    
                    <div className="text-center mt-6">
                        <p className="text-teal-200 text-sm">
                            Already have an account?{' '}
                            <button 
                                type="button"
                                onClick={() => setAppScreen('login')}
                                className="text-gh-teal font-semibold hover:underline"
                            >
                                Sign In
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    const VerificationScreen = () => {
        const [code, setCode] = useState(['', '', '', '', '', '']);
        const [isLoading, setIsLoading] = useState(false);
        const [error, setError] = useState('');
        const [resendTimer, setResendTimer] = useState(60);
        const [canResend, setCanResend] = useState(false);
        const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

        // Countdown timer for resend
        useEffect(() => {
            if (resendTimer > 0) {
                const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
                return () => clearTimeout(timer);
            } else {
                setCanResend(true);
            }
        }, [resendTimer]);

        const handleCodeChange = (index: number, value: string) => {
            if (value.length > 1) return; // Only allow single digit
            
            const newCode = [...code];
            newCode[index] = value.replace(/\D/g, ''); // Only numbers
            setCode(newCode);
            setError('');

            // Auto-focus next input
            if (value && index < 5) {
                inputRefs.current[index + 1]?.focus();
            }
        };

        const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Backspace' && !code[index] && index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
        };

        const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
            const newCode = [...code];
            for (let i = 0; i < 6; i++) {
                newCode[i] = pastedData[i] || '';
            }
            setCode(newCode);
            if (pastedData.length === 6) {
                inputRefs.current[5]?.focus();
            }
        };

        const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const enteredCode = code.join('');
            
            if (enteredCode.length !== 6) {
                setError('Please enter the complete 6-digit code');
                return;
            }

            setIsLoading(true);
            setError('');

            // Simulate verification
            setTimeout(() => {
                if (enteredCode === verificationCode) {
                    // Verification successful - create user account
                    if (pendingSignupData) {
                        const newUser: User = {
                            name: pendingSignupData.fullName,
                            phone: pendingSignupData.phone,
                            avatarUrl: `https://picsum.photos/seed/${pendingSignupData.phone}/100/100`,
                            kycStatus: 'Unverified' // KYC is optional - user can complete later
                        };
                        setUser(newUser);
                        setIsAuthenticated(true);
                        setPendingSignupData(null);
                        setVerificationCode('');
                        setAppScreen('main');
                    }
                } else {
                    setError('Invalid verification code. Please try again.');
                    setCode(['', '', '', '', '', '']);
                    inputRefs.current[0]?.focus();
                }
                setIsLoading(false);
            }, 1000);
        };

        const handleResendCode = () => {
            if (!canResend || !pendingSignupData) return;
            
            // Generate new code
            const newCode = Math.floor(100000 + Math.random() * 900000).toString();
            setVerificationCode(newCode);
            setResendTimer(60);
            setCanResend(false);
            
            // Simulate sending code
            if (pendingSignupData.email) {
                alert(`New verification code sent to ${pendingSignupData.email}: ${newCode}\n\n(In production, this would be sent via Email)`);
            } else {
                alert(`New verification code sent to ${pendingSignupData.phone}: ${newCode}\n\n(In production, this would be sent via SMS)`);
            }
        };

        return (
            <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <div className="flex items-center justify-center gap-3 mb-6">
                            <LetsPayLogo size="large" />
                            <div className="text-left">
                                <h1 className="text-3xl font-bold text-white">Let's Pay</h1>
                                <p className="text-teal-200 text-sm">Fast. Secure. Borderless.</p>
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Verify Your Account</h2>
                        <p className="text-teal-200">
                            {pendingSignupData?.email 
                                ? `Enter the 6-digit code sent to ${pendingSignupData.email}`
                                : `Enter the 6-digit code sent to ${pendingSignupData?.phone || 'your phone'}`
                            }
                        </p>
                    </div>
                    
                    <Card className="bg-white/95 backdrop-blur">
                        <form onSubmit={handleVerify} className="space-y-6">
                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-center gap-2">
                                {code.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => (inputRefs.current[index] = el)}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleCodeChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        onPaste={index === 0 ? handlePaste : undefined}
                                        className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:border-gh-teal focus:outline-none"
                                        required
                                    />
                                ))}
                            </div>

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Verifying...' : 'Verify Account'}
                            </Button>

                            <div className="text-center">
                                <p className="text-sm text-gray-600 mb-2">
                                    Didn't receive the code?
                                </p>
                                <button
                                    type="button"
                                    onClick={handleResendCode}
                                    disabled={!canResend}
                                    className={`text-sm font-semibold ${
                                        canResend 
                                            ? 'text-gh-teal hover:underline' 
                                            : 'text-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    {canResend 
                                        ? 'Resend Code' 
                                        : `Resend in ${resendTimer}s`
                                    }
                                </button>
                            </div>

                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPendingSignupData(null);
                                        setVerificationCode('');
                                        setAppScreen('signup');
                                    }}
                                    className="text-sm text-gh-teal hover:underline"
                                >
                                    ← Back to Sign Up
                                </button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        );
    };

    const KYCScreen = () => {
        const [formData, setFormData] = useState({
            fullName: '',
            dateOfBirth: '',
            idType: 'ghanaCard',
            idNumber: '',
            address: '',
            city: '',
            region: '',
            occupation: '',
        });
        const [idDocument, setIdDocument] = useState<string | null>(null);
        const [selfie, setSelfie] = useState<string | null>(null);
        const [currentStep, setCurrentStep] = useState(0);
        const fileInputRef = useRef<HTMLInputElement>(null);
        const selfieInputRef = useRef<HTMLInputElement>(null);

        const handleInputChange = (field: string, value: string) => {
            setFormData(prev => ({ ...prev, [field]: value }));
        };

        const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'id' | 'selfie') => {
            const file = e.target.files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const imageUrl = event.target?.result as string;
                    if (type === 'id') {
                        setIdDocument(imageUrl);
                    } else {
                        setSelfie(imageUrl);
                    }
                };
                reader.readAsDataURL(file);
            }
        };

        const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            // Simulate KYC submission
            setTimeout(() => {
                setHasCompletedKYC(true);
                if (user) {
                    // Update user KYC status to Pending (will be Verified after admin review)
                    setUser({ ...user, kycStatus: 'Pending' });
                }
                // Return to main app
                setAppScreen('main');
                alert('KYC submitted successfully! Your verification is pending review. You can now make transactions.');
            }, 1500);
        };

        if (currentStep === 0) {
            return (
                <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center p-6">
                    <div className="w-full max-w-md">
                        <div className="text-center mb-8">
                            <div className="w-20 h-20 bg-gh-teal rounded-full mx-auto flex items-center justify-center mb-4 shadow-2xl">
                                <span className="text-3xl">🆔</span>
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Verify Your Identity</h1>
                            <p className="text-teal-200">Complete KYC to unlock all features</p>
                        </div>
                        
                        <Card className="bg-white/95 backdrop-blur">
                            <form onSubmit={(e) => { e.preventDefault(); setCurrentStep(1); }} className="space-y-4">
                                <Input
                                    label="Full Name"
                                    placeholder="Enter your full name"
                                    value={formData.fullName}
                                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                                    required
                                />
                                <Input
                                    label="Date of Birth"
                                    type="date"
                                    value={formData.dateOfBirth}
                                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                    required
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">ID Type</label>
                                    <select
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition"
                                        value={formData.idType}
                                        onChange={(e) => handleInputChange('idType', e.target.value)}
                                        required
                                    >
                                        <option value="ghanaCard">Ghana Card</option>
                                        <option value="passport">Passport</option>
                                        <option value="driversLicense">Driver's License</option>
                                        <option value="votersId">Voter's ID</option>
                                    </select>
                                </div>
                                <Input
                                    label="ID Number"
                                    placeholder="Enter your ID number"
                                    value={formData.idNumber}
                                    onChange={(e) => handleInputChange('idNumber', e.target.value)}
                                    required
                                />
                                <Button type="submit" className="w-full">Continue</Button>
                            </form>
                        </Card>
                    </div>
                </div>
            );
        }

        if (currentStep === 1) {
            return (
                <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center p-6">
                    <div className="w-full max-w-md">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-white mb-2">Additional Information</h1>
                            <p className="text-teal-200">Help us verify your identity</p>
                        </div>
                        
                        <Card className="bg-white/95 backdrop-blur">
                            <form onSubmit={(e) => { e.preventDefault(); setCurrentStep(2); }} className="space-y-4">
                                <Input
                                    label="Residential Address"
                                    placeholder="Enter your address"
                                    value={formData.address}
                                    onChange={(e) => handleInputChange('address', e.target.value)}
                                    required
                                />
                                <Input
                                    label="City"
                                    placeholder="Enter your city"
                                    value={formData.city}
                                    onChange={(e) => handleInputChange('city', e.target.value)}
                                    required
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
                                    <select
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition"
                                        value={formData.region}
                                        onChange={(e) => handleInputChange('region', e.target.value)}
                                        required
                                    >
                                        <option value="">Select Region</option>
                                        <option value="Greater Accra">Greater Accra</option>
                                        <option value="Ashanti">Ashanti</option>
                                        <option value="Western">Western</option>
                                        <option value="Eastern">Eastern</option>
                                        <option value="Central">Central</option>
                                        <option value="Northern">Northern</option>
                                        <option value="Volta">Volta</option>
                                        <option value="Upper East">Upper East</option>
                                        <option value="Upper West">Upper West</option>
                                    </select>
                                </div>
                                <Input
                                    label="Occupation"
                                    placeholder="Enter your occupation"
                                    value={formData.occupation}
                                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                                    required
                                />
                                <div className="flex gap-2">
                                    <Button type="button" onClick={() => setCurrentStep(0)} variant="secondary" className="flex-1">Back</Button>
                                    <Button type="submit" className="flex-1">Continue</Button>
                                </div>
                            </form>
                        </Card>
                    </div>
                </div>
            );
        }

        return (
            <div className="min-h-screen bg-gradient-to-br from-gh-navy via-blue-900 to-gh-navy flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">Upload Documents</h1>
                        <p className="text-teal-200">Upload your ID and selfie for verification</p>
                    </div>
                    
                    <Card className="bg-white/95 backdrop-blur">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">ID Document Photo</label>
                                {idDocument ? (
                                    <div className="space-y-2">
                                        <img src={idDocument} alt="ID Document" className="w-full rounded-lg border-2 border-gray-200" />
                                        <Button type="button" onClick={() => fileInputRef.current?.click()} variant="secondary" className="w-full">
                                            Change Photo
                                        </Button>
                                    </div>
                                ) : (
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-gh-teal rounded-lg p-8 text-center cursor-pointer hover:bg-teal-50 transition-colors"
                                    >
                                        <p className="text-gh-teal font-semibold mb-1">Tap to Upload ID</p>
                                        <p className="text-sm text-gray-500">Take a clear photo of your ID</p>
                                    </div>
                                )}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    onChange={(e) => handleFileUpload(e, 'id')}
                                    className="hidden"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Selfie Photo</label>
                                {selfie ? (
                                    <div className="space-y-2">
                                        <img src={selfie} alt="Selfie" className="w-full rounded-lg border-2 border-gray-200" />
                                        <Button type="button" onClick={() => selfieInputRef.current?.click()} variant="secondary" className="w-full">
                                            Retake Selfie
                                        </Button>
                                    </div>
                                ) : (
                                    <div
                                        onClick={() => selfieInputRef.current?.click()}
                                        className="border-2 border-dashed border-gh-teal rounded-lg p-8 text-center cursor-pointer hover:bg-teal-50 transition-colors"
                                    >
                                        <p className="text-gh-teal font-semibold mb-1">Tap to Take Selfie</p>
                                        <p className="text-sm text-gray-500">Hold your phone and take a selfie</p>
                                    </div>
                                )}
                                <input
                                    ref={selfieInputRef}
                                    type="file"
                                    accept="image/*"
                                    capture="user"
                                    onChange={(e) => handleFileUpload(e, 'selfie')}
                                    className="hidden"
                                />
                            </div>
                            
                            <div className="flex gap-2">
                                <Button type="button" onClick={() => setCurrentStep(1)} variant="secondary" className="flex-1">Back</Button>
                                <Button type="submit" className="flex-1" disabled={!idDocument || !selfie}>
                                    Submit for Verification
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        );
    };

    // Render appropriate screen based on app state
    if (appScreen === 'splash') {
        return <SplashScreen />;
    }

    if (appScreen === 'onboarding') {
        return <OnboardingScreen />;
    }

    if (appScreen === 'login') {
        return <LoginScreen />;
    }

    if (appScreen === 'signup') {
        return <SignupScreen />;
    }

    if (appScreen === 'verification') {
        return <VerificationScreen />;
    }

    if (appScreen === 'kyc') {
        return <KYCScreen />;
    }

    // Main App (only render if authenticated and user exists)
    if (!user || !isAuthenticated) {
        return null;
    }

    return (
        <div className="max-w-lg mx-auto bg-gh-light-gray min-h-screen shadow-2xl md:my-4 md:rounded-2xl overflow-hidden">
            <Header user={user} onProfileClick={() => handleAction('profile')} />
            <main className="p-4 space-y-6 bg-white">
                <BalanceCard balance={balance} onAdd={() => handleAction('addFunds')} onWithdraw={() => handleAction('withdraw')} />
                <Card>
                    <QuickActions onAction={handleAction} />
                </Card>
                <FinancialTip tip={financialTip} isLoading={isLoadingTip} />
                <Card>
                    <h2 className="text-lg font-bold text-gh-navy mb-2">Recent Transactions</h2>
                    <ul>
                        {transactions.slice(0, 3).map(tx => <TransactionItem key={tx.id} transaction={tx} />)}
                    </ul>
                    <div className="text-center mt-4">
                        <Button variant="ghost" onClick={() => handleAction('transactions')}>View All</Button>
                    </div>
                </Card>
            </main>
            <Modal 
                isOpen={activeModal !== null} 
                onClose={closeModal} 
                title={getModalTitle()}
                showBack={activeModal === 'merchant' && (!!selectedMerchant || shoppingStep !== 'category') && !(selectedMerchant?.category === 'Food' && merchantViewMode === null)}
                onBack={handleBack}
            >
                {renderModalContent()}
            </Modal>

            {/* KYC Required Modal */}
            <Modal
                isOpen={showKYCModal}
                onClose={() => setShowKYCModal(false)}
                title="KYC Verification Required"
            >
                <div className="space-y-4">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-gh-teal/20 rounded-full mx-auto flex items-center justify-center mb-4">
                            <span className="text-3xl">🆔</span>
                        </div>
                        <h3 className="text-lg font-bold text-gh-navy mb-2">
                            Complete KYC to Continue
                        </h3>
                        <p className="text-gray-600 text-sm">
                            To send money, request funds, split bills, or make merchant payments, 
                            you need to complete your KYC (Know Your Customer) verification.
                        </p>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm text-blue-800">
                            <strong>Why KYC?</strong> KYC helps us keep your account secure and comply 
                            with financial regulations. The process takes just a few minutes.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => setShowKYCModal(false)}
                            className="flex-1"
                        >
                            Maybe Later
                        </Button>
                        <Button
                            onClick={() => {
                                setShowKYCModal(false);
                                setAppScreen('kyc');
                            }}
                            className="flex-1"
                        >
                            Complete KYC Now
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}