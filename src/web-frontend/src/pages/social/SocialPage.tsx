import { CreatePost } from "../../components/Forms/CreatePost";
import { FeedTabs } from "../../components/Navigation/FeedTabs";
import { SearchBar } from "../../components/Navigation/SearchBar";
import { Sidebar } from "../../components/Navigation/SideBar";
import { SocialUserButtons } from "../../components/Social/SocialUserButtons";
import "./css/SocialPage.css";
import { PostList } from "../../components/Social/PostList";
import { ProfileCard } from "../../components/BoxSections/ProfileCard";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export const SocialPage = () => {
  const [activeTab, setActiveTab] = useState<"forYou" | "following">("forYou");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q")?.trim() ?? "";
  const searchPosts = (query: string) => {
    const value = query.trim();
    setSearchParams(value ? { q: value } : {});
  };

  const handleTabChange = (tab: "forYou" | "following") => {
    setActiveTab(tab);
  };
  const handlePost = () => {
    setRefreshTrigger((prev) => prev + 1);
  };
  return (
    <div className="social-page">
      <div className="sidebar-section">
        <Sidebar />
      </div>
      <div className="searchBar-section">
        <SearchBar
          key={search}
          placeholder="Search posts"
          initialValue={search}
          onSearch={searchPosts}
          onChange={value => { if (!value && search) searchPosts(""); }}
        />
      </div>
      <div className="right-section">
        <div className="right-header">
          <SocialUserButtons />
        </div>
      </div>
      <div className="trendingBox-section">
        {/* <TrendingBox /> */}
        <ProfileCard />
      </div>
      <div className="main-section">
        <div className="social-tabs">
          {search ? (
            <button type="button" onClick={() => searchPosts("")}>Clear search</button>
          ) : (
            <FeedTabs defaultTab={activeTab} onTabChange={handleTabChange} />
          )}
        </div>
        <CreatePost onPost={handlePost} />
        <div className="feed-content">
          <PostList
            key={search || activeTab}
            search={search}
            postListType={search || activeTab === "forYou" ? "EXPLORE_POSTS" : "FOLLOWING_POSTS"}
            refreshTrigger={refreshTrigger}
          />
        </div>
      </div>
    </div>
  );
};
