import logo from './logo.svg';
import './App.css';
import React from 'react'
import { BrowserRouter as Router, Routes,Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Features from './components/Features';
import Footer from './components/Footer';
import Auth from './pages/Auth';
import About from './pages/About';
import Overview from './pages/Overview';
import UpdatesPage from './pages/UpdatesPage';
import QuickStartGuide from './pages/QuickStartGuide';
import EnergyOverview from './pages/EnergyOverview';
import TokenStatistics from './pages/TokenStatistics';
import Rewards from './pages/Rewards';
import BuyTokens from './pages/BuyTokens';
import SellTokens from './pages/SellTokens';
import TradeHistory from './pages/TradeHistory';
import TokensWallet from './pages/TokensWallet';
import TransferTokens from './pages/TransferTokens';
import TransactionHistory from './pages/TransactionHistory';
import EnergyDashboard from './pages/EnergyDashboard';
import SetPrice from './pages/SetPrice';
import PriceTrends from './pages/ViewPriceTrends';
import PriceAnalytics from './pages/PriceAnalytics';
import ProductionInsight from './pages/ProductionInsight';
import UserReports from './pages/UserReports';
import VirtualAssistant from './pages/VirtualAssistant';
import InteractiveTutorials from './pages/InteractiveTutorials';
import ContactUs from './pages/ContactUs';
import FAQ from './pages/FAQ';
import EventsPage from './pages/Events';
import TeamPage from './pages/Team';
import HelpPage from './pages/Helps';
import PasscodePage from './pages/Passcode';
import Profile from './pages/ProfilePage';
import Chatbots from './components/Chatbots';
import AIButton from './components/AIButton';
import BuyEnergyCredits from './pages/BuyEnergyCredits';
import SellEnergyCredits from './pages/SellEnergyCredits';
import EnergyAuction from './pages/EnergyAuction';
import MyTokens from './pages/MyTokens';
import EnergyCosumption from './pages/EnergyConsumption';
import AuctionHistory from './pages/AuctionHistory';
import UserProfile from './pages/UserProfile';
import SettingsPage from './pages/SettingPages';
//import MeetTheAI from './pages/MeetTheAI';
const App = () => {
  return (
    <Router>
            <Routes>
                <Route path="/" element={<> <Header /><Hero /><Features /><Footer/>   </>} />
                <Route path='/overview' element={<Overview/>}/>
                <Route path='/latest updates' element={<UpdatesPage/>}/>
                <Route path='/Quick Start Guide' element={<QuickStartGuide/>}/>
                <Route path='/Energy Overview' element={<EnergyOverview/>}/>
                <Route path='/Token Statistics' element={<TokenStatistics/>}/>
                <Route path='/Rewards' element={<Rewards/>}/>
                <Route path='/Buy Tokens' element={<BuyTokens/>}/>
                <Route path='/Sell Tokens' element={<SellTokens/>}/>
                <Route path='/Trade History' element={<TradeHistory/>}/>
                <Route path='/Buy Energy Credits' element={<BuyEnergyCredits/>}/>
                <Route path='/Sell Energy Credits' element={<SellEnergyCredits/>}/>
                <Route path='/Energy Auctions' element={<EnergyAuction/>}/>
                <Route path='/My Tokens' element={<MyTokens/>}/>
                <Route path='/Token Wallet' element={<TokensWallet/>}/>
                <Route path='/Transfer Tokens' element={<TransferTokens/>}/>
                <Route path='/Transaction History' element={<TransactionHistory/>}/>
                <Route path='/Energy Dashboard' element={<EnergyDashboard/>}/>
                <Route path='/Transaction History' element={<TransactionHistory/>}/>
                <Route path='/Auction History' element={<AuctionHistory/>}/>
                <Route path='/Set Prices (Admin Only)' element={<SetPrice/>}/>
                <Route path='/View Price trends' element={<PriceTrends/>}/>
                <Route path='/Price Analytics' element={<PriceAnalytics/>}/>
                <Route path='/Energy Consumption' element={<EnergyCosumption/>}/>
                <Route path='/Production Insights' element={<ProductionInsight/>}/>
                <Route path='/User Reports' element={<UserReports/>}/>
                <Route path='/Virtual Assistance' element={<VirtualAssistant/>}/>
                <Route path='/Profile' element={<UserProfile/>}/>
                <Route path='/Settings' element={<SettingsPage/>}/>
                <Route path='/Interactive Tutorials' element={<InteractiveTutorials/>}/>
                <Route path='/Contact Us' element={<ContactUs/>}/>
                <Route path='/FAQ' element={<FAQ/>}/>
                <Route path='/about' element={<About/>}/>
                <Route path='/events' element={<EventsPage/>}/>
                <Route path='/team' element={<TeamPage/>}/>
                <Route path='/Help' element={<HelpPage/>}/>
                <Route path="/auth" element={<Auth />} /> 
                <Route path='/verify-passcode/:userId' element={<PasscodePage/>}/>
                <Route path='/profile-update' element={<Profile/>}/>
            </Routes>
            <AIButton/>
            <Chatbots/>
        </Router>
  );
};

export default App;
