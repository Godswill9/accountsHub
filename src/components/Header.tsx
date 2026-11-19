import LanguageSwitcher from "@/components/LanguageSwitcher";
import { live } from "@/lib/live";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, User, ChevronDown, Menu, Globe, Flag, X, LogOut, AlertTriangle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import SupportTicketButton from "./SupportTicketButton";
import WalletButton from "./WalletButton";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/authService";
import { clearAuthStatus } from "@/pages/ProtectedRoute";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getUserPayments } from '@/services/paymentService';
import { ticketService } from "@/services/ticketService";
import { messageService } from "@/services//messageService";
import {
  getNotifications
} from "@/services/notificationService";
import { getOrders } from "@/services/orderService";
import axios from "axios";

// Remembered across page changes, so the header shows at once (no "Login / Sign up" flash, no empty badges)
// and doesn't download everything again on every click.
const HEADER_POLL_MS = 30000;
const remembered = {
  auth: false, firstName: "", userId: "", at: 0,
  orders: [] as any[], payments: [] as any[], notifications: [] as any[],
  messagesCount: {} as Record<string, number>, unreadCounts: {} as Record<string, number>,
  banned: false, suspended: false, suspendedUntil: null as string | null,
};

const Header = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const [userId, setUserId] = useState(remembered.userId)
  const [firstName, setFirstName] = useState(remembered.firstName)
  const [orders, setOrders] = useState(remembered.orders);
  const [payments, setPayments] = useState(remembered.payments);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(remembered.auth);
  const [notifications, setNotifications] = useState(remembered.notifications);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>(remembered.unreadCounts);
  const [accountBanStatus, setAccountBanStatus] = useState(remembered.banned)
  const [accountSuspendedStatus, setAccountSuspendedStatus] = useState(remembered.suspended)
  const [suspendedUntil, setSuspendedUntil] = useState<string | null>(remembered.suspendedUntil)
  const [messagesCount, setMessagesCount] = useState<Record<string, number>>(remembered.messagesCount);
  useEffect(() => {
    Object.assign(remembered, { auth: isAuthenticated, firstName, userId, orders, payments, notifications, messagesCount,
      unreadCounts, banned: accountBanStatus, suspended: accountSuspendedStatus, suspendedUntil });
  }, [isAuthenticated, firstName, userId, orders, payments, notifications, messagesCount, unreadCounts,
      accountBanStatus, accountSuspendedStatus, suspendedUntil]);


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/digital-products?search=${encodeURIComponent(searchQuery)}`);
  };

  // Unread seller messages per order chat, all chats fetched at once.
  // shortcut: one request per order chat; a single "unread counts" endpoint would be lighter once users have many orders.
  const fetchChatCounts = async (id: string) => {
    const conversations = (await fetchMessages(id)) || [];
    const counts = await Promise.all(conversations.map(async (c: any) => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/${c.order_id}`, { withCredentials: true });
        return [c.order_id, res.data.filter((m: any) => m.seen_by_receiver === 0 && m.sender_role === "seller").length];
      } catch {
        return [c.order_id, 0];
      }
    }));
    setMessagesCount(Object.fromEntries(counts));
  };

const unreadConversationsCount = Object.values(messagesCount).filter(
  (count) => count > 0
).length;

   const fetchMessages= async(sellerId: string)=>{
       try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/conversations/${sellerId}`, {withCredentials:true}
        );
        return res.data.conversations
      } catch (err) {
        console.error("Error fetching seller messages", err);
      }
  }

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await authService.verifyUser();
        if (response.message === "Please log in again.") {
          setIsAuthenticated(false);
          return null;
        }
        // banning and suspension: suspended is its own state, not a ban
        setSuspendedUntil(response?.date_unsuspended || null);
        setAccountBanStatus(response?.acc_status === "Banned");
        setAccountSuspendedStatus(response?.acc_status === "Suspended");
        setIsAuthenticated(true);
        setUserId(response.id)
        setFirstName(String(response.fullName || '').trim().split(/\s+/)[0])
        // All at the same time, not one after another: each call to the live server takes about a second.
        await Promise.all([fetchNotifications(response.id), fetchOrders(response.id), fetchPayments(response.id),
          fetchChatCounts(response.id), fetchTicketCounts(response.id)]);
        remembered.at = Date.now();
      } catch (error) {
        console.error("Authentication error", error);
        return null;
      }
    };

    // Loaded moments ago on the previous page: show that and let the timer refresh it.
    if (Date.now() - remembered.at > HEADER_POLL_MS / 2) checkAuthStatus();
    return live(checkAuthStatus, HEADER_POLL_MS);
  }, []);

  const logout = async () =>{
    try {
      await authService.logout();
      clearAuthStatus();
      remembered.at = 0; // next login loads fresh
      setIsAuthenticated(false);
      setOrders([]); setPayments([]); setNotifications([]); setMessagesCount({}); setUnreadCounts({});
      navigate("/login");
    } catch (error) {
      console.error("Logout error", error);
    }
  }

 const fetchNotifications = async (id) => {
  try {
    const data = await getNotifications(id);
    const unseen = (data || []).filter(item => item.seen !== "SEEN");
    setNotifications(unseen);
  } catch (error) {
    // handle error
  }
};
// Unread support replies per ticket, all tickets fetched at once.
const fetchTicketCounts = async (id) => {
  try {
    const tickets = (await ticketService.getUserTickets(id)) || [];
    const counts = await Promise.all(tickets.map(async (t) => {
      try {
        const messages = await messageService.fetchMessages({ ticket_id: t.ticket_id });
        return [t.ticket_id, messages.filter((msg) => msg.seen_by_user === 0).length];
      } catch {
        return [t.ticket_id, 0];
      }
    }));
    setUnreadCounts(Object.fromEntries(counts.filter(([, n]) => n > 0)));
  } catch (error) {
    // handle error
  }
};


   const fetchOrders = async (id: string) => {
  try {
    const data = await getOrders(id);
    const unseenOrders = (data.order || []).filter(item => item.seen_by_user === null);
    setOrders(unseenOrders);
    // console.log(unseenOrders);
  } catch (error) {
    // handle error
  }
};



 const fetchPayments = async (id) => {
  try {
    const response = await getUserPayments(id);
    const unseenPayments = (response.payments || []).filter(item => item.seen_by_user === null);
    setPayments(unseenPayments);
    // console.log(unseenPayments);
  } catch (error) {
    // handle error
  }
};


  return (
   <header className="w-full bg-white shadow-sm sticky top-0 z-50">
    {accountBanStatus && (
  <div className="fixed top-0 left-0 w-full z-50 bg-red-600 text-white text-sm sm:text-base font-medium px-4 py-2 shadow-md flex items-center justify-center gap-2">
    <AlertTriangle className="w-4 h-4" />
    This user has been <span className="font-semibold">banned</span>.
  </div>
 )} 

  {accountSuspendedStatus && ( 
<div className="fixed top-0 left-0 w-full z-50 bg-yellow-400 text-yellow-900 text-sm sm:text-base font-medium px-4 py-3 shadow-md">
  <div className="max-w-4xl mx-auto flex items-start gap-2 text-center sm:text-left flex-wrap justify-center sm:justify-start">
    <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
    <span>
      Your account is <span className="font-semibold">suspended</span>
      {suspendedUntil ? ` until ${new Date(suspendedUntil).toLocaleString()}` : ""}. You can't buy or withdraw until then.
      Message Support for more information.
    </span>
  </div>
</div> )}

      {/* Top dark navbar */}
      <div className="bg-brand-900 text-white py-2">
        <div className="container mx-auto px-4 flex items-center justify-between gap-2">
          <div className="text-sm truncate min-w-0">
            {isAuthenticated ? (
              <span>Welcome back{firstName ? <>, <span className="font-semibold">{firstName}</span></> : ""} 👋</span>
            ) : (
              <span className="text-white/80">
                <span className="hidden sm:inline">Buy verified social media accounts — </span>secure &amp; instant
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <LanguageSwitcher className="text-white" />

            {!isAuthenticated && (
              <div className="flex items-center gap-2">
                <Link to="/signup" className="hidden sm:block">
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-transparent border-white text-white hover:bg-white/10"
                  >
                    <span className="text-sm">+ Sign Up</span>
                  </Button>
                </Link>

                <Link to="/login">
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <span className="text-sm sm:block">Login</span>
                  </Button>
                </Link>
              </div>
            )}
          {isAuthenticated && (
  <div className="flex items-center gap-1 sm:gap-2">
    <Link to="/account">
      <Button size="sm" variant="ghost" className="text-white hover:bg-white/10 hover:text-white rounded-lg px-2 sm:px-3">
        <User className="h-4 w-4 sm:mr-2" />
        <span className="text-sm hidden sm:inline">My Account</span>
      </Button>
    </Link>
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className="text-white hover:bg-white/10 hover:text-white rounded-lg px-2 sm:px-3"
          aria-label="Logout"
        >
          <LogOut className="h-4 w-4 sm:mr-2" />
          <span className="text-sm hidden sm:inline">Logout</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Log out?</AlertDialogTitle>
          <AlertDialogDescription>You'll need to log in again to see your wallet, orders and chats.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Stay logged in</AlertDialogCancel>
          <AlertDialogAction onClick={() => logout()}>Log out</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
)}
          </div>
        </div>
      </div>

      {/* Middle navigation - Mobile & Desktop */}
      <div className="border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <nav
            className="flex items-center justify-between"
            style={{ height: "50px" }}
          >
            <div className="flex items-center">
              <Link to="/" className="flex items-center text-blue-900 mr-4 h-12">
                <img
                  src="/logo.png"
                  alt="Accounts Hub Logo"
                  className="h-9 w-auto mr-2"
                />
              </Link>


{/* Mobile view */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 sm:w-80">
                  <div className="flex flex-col gap-4 py-4">
                    <Link
                      to="/"
                      className="text-sm font-medium text-gray-700 hover:text-blue-600 px-4 py-2"
                    >
                      Home
                    </Link>

                    <Link
                      to="/digital-products"
                      className="text-sm font-medium text-gray-700 hover:text-blue-600 px-4 py-2"
                    >
                      Social Media Accounts
                    </Link>

{isAuthenticated && (
  <div className="flex flex-col gap-2">

    <Link
  to="/orders"
  className="relative text-sm font-medium text-gray-700 hover:text-blue-600 px-4 py-2"
>
  My Orders
  {orders?.length > 0 && (
    <span className="absolute top-3 right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
      {orders.length}
    </span>
  )}
  {unreadConversationsCount > 0 && (
    <span className="absolute top-3 right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-yellow-600 rounded-full">
      {unreadConversationsCount}
    </span>
  )}
</Link>

<Link
  to="/notifications"
  className="relative text-sm font-medium text-gray-700 hover:text-blue-600 px-4 py-2"
>
  Notifications
  {notifications?.length > 0 && (
    <span className="absolute top-3 right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
      {notifications.length}
    </span>
  )}
</Link>

<Link
  to="/payment-history"
  className="relative text-sm font-medium text-gray-700 hover:text-blue-600 px-4 py-2"
>
  Payment History
  {payments?.length > 0 && (
    <span className="absolute top-3 right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
      {payments.length}
    </span>
  )}
</Link>

<Link
  to="/account"
  className="text-sm font-medium text-gray-700 hover:text-blue-600 px-4 py-2"
>
  My Account
</Link>
  </div>
)}
                    <a
                      href={import.meta.env.VITE_SELLER_URL}
                      className="text-sm font-medium text-brand-600 hover:text-brand-800 px-4 py-2"
                    >
                      Become a seller
                    </a>
                    

                    {!isAuthenticated && (
                      <Link to="/signup" className="md:hidden px-4 py-2">
                        <Button variant="outline" className="w-full">
                          <span className="text-sm">+ Sign Up</span>
                        </Button>
                      </Link>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

{/* pc view */}
              <div className="hidden md:flex md:items-center md:space-x-4 lg:space-x-8">
                <Link
                  to="/"
                  className="text-sm font-medium text-gray-700 hover:text-blue-600"
                >
                  Home
                </Link>
                <Link
                  to="/digital-products"
                  className="text-sm font-medium text-gray-700 hover:text-blue-600"
                >
                  Social Media Accounts
                </Link>

                    {isAuthenticated && (
    <div className="hidden md:flex md:items-center md:space-x-8">
           <SupportTicketButton unread={Object.keys(unreadCounts).length}/>
<Link
  to="/orders"
  className="relative text-sm font-medium text-gray-700 hover:text-blue-600"
>
  My Orders
  {orders?.length > 0 && (
    <span className="absolute -top-1 -right-5 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
      {orders.length}
    </span>
  )}
  {unreadConversationsCount > 0 && (
    <span className="absolute -top-1 -right-5 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-yellow-600 rounded-full">
      {unreadConversationsCount}
    </span>
  )}
</Link>

<Link
  to="/payment-history"
  className="relative text-sm font-medium text-gray-700 hover:text-blue-600"
>
  Payment History
  {payments?.length > 0 && (
    <span className="absolute -top-1 -right-5 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
      {payments.length}
    </span>
  )}
</Link>

<Link
  to="/notifications"
  className="relative text-sm font-medium text-gray-700 hover:text-blue-600"
>
  Notifications
  {notifications?.length > 0 && (
    <span className="absolute -top-1 -right-5 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
      {notifications.length}
    </span>
  )}
</Link>

  </div>
)}
              </div>
            </div>

            <div className="hidden md:flex md:items-center md:space-x-4">
              {isAuthenticated && <WalletButton />}
              <a
                href={import.meta.env.VITE_SELLER_URL}
                className="text-sm font-medium text-brand-600 hover:text-brand-800 flex items-center"
              >
                Become a seller
              </a>
            </div>
            <div className="md:hidden flex items-center space-x-2">
              {isAuthenticated && <WalletButton />}
              {isAuthenticated && <SupportTicketButton unread={Object.keys(unreadCounts).length}/>}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
