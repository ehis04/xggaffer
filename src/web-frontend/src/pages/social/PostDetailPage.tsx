import { useNavigate } from "react-router-dom";
import { ProfileCard } from "../../components/BoxSections/ProfileCard";
import { SearchBar } from "../../components/Navigation/SearchBar";
import { Sidebar } from "../../components/Navigation/SideBar";
import { PostDetail } from "../../components/Social/PostDetail";
import { SocialUserButtons } from "../../components/Social/SocialUserButtons";
import "./css/SocialPage.css";

export const PostDetailPage = () => {
    const navigate = useNavigate();
    return (
        <div className="social-page">
            <div className="sidebar-section"> 
                <Sidebar />
            </div>
            <div className="searchBar-section">
                <SearchBar
                    placeholder="Search posts"
                    onSearch={query => navigate(`/social?${new URLSearchParams({ q: query.trim() })}`)}
                />
            </div>
            <div className="right-section">
                <div className="right-header">
                    <SocialUserButtons />
                </div>
            </div>
            <div className="trendingBox-section">
                <ProfileCard />
            </div>
            <div className="main-section">
                <div className="feed-content">
                    <PostDetail />
                </div>
            </div>
        </div>
    )
}