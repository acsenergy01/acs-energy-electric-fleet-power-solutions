
import React from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { Mail, Phone, Linkedin, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0a192f] text-gray-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="mb-6 bg-white/5 p-4 rounded-2xl inline-block">
              <img 
                src="/acs-energy-logo.png" 
                alt="ACS Energy" 
                className="h-10 w-auto object-contain brightness-0 invert opacity-90" 
              />
            </div>
            <p className="text-sm leading-relaxed mb-6">
              Modern energy infrastructure for the electric revolution. 
              Helping fleets scale with affordable, green power.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-emerald-400 transition-colors"><Linkedin size={20} /></a>
              <a href="#" className="hover:text-emerald-400 transition-colors"><Twitter size={20} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-6">Company</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to={AppRoute.Home} className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to={AppRoute.ForFleets} className="hover:text-white transition-colors">Our Solutions</Link></li>
              <li><Link to={AppRoute.FAQ} className="hover:text-white transition-colors">FAQs</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Solutions */}
          <div>
            <h4 className="text-white font-semibold mb-6">Solutions</h4>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">E-Bus Depots</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Logistics Fleets</a></li>
              <li><a href="#" className="hover:text-white transition-colors">EV Charging Hubs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Energy Desk Services</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-6">Contact Us</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center space-x-3">
                <Mail size={16} className="text-emerald-400" />
                <span>desk@acsenergy.in</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={16} className="text-emerald-400" />
                <span>+91 98765 43210</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs">© 2024 Ayka Control Systems Energy Infrastructure. All rights reserved.</p>
          <p className="text-xs mt-4 md:mt-0">Designed for the Indian Electricity Market.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
