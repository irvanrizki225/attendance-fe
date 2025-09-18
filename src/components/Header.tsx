"use client";
import "moment/locale/id";
import { useHydrationSafeTime } from "@/hooks/useHydrationSafeTime";

const Header: React.FC = () => {
    const { currentTime, isHydrated } = useHydrationSafeTime();

    return (
        <header className="bg-indigo-600 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-4">
                    <div className="flex items-center space-x-3">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                        <div className="text-white">
                            <h1 className="text-2xl font-bold">AttendanceApp</h1>
                            <p className="text-white/80 text-sm">Sistem Manajemen Absensi</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 text-white">
                            <div className="flex flex-col items-end">
                                <div className="flex items-center space-x-2">
                                    <div className="pulse-dot w-3 h-3 bg-green-400 rounded-full"></div>
                                    <span className="text-sm font-medium">
                                        {isHydrated && currentTime 
                                            ? `${currentTime.format("HH:mm:ss")} | ${currentTime.format("dddd, DD MMMM YYYY")}`
                                            : "Loading..."
                                        }
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;