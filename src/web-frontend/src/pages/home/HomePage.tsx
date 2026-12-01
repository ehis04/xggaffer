import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Sidebar, type UserData } from "../../components/Navigation/SideBar";
import { SocialUserButtons } from "../../components/Social/SocialUserButtons";
import { getUserProfile } from "../../components/Navigation/functions/getUserProfile";
import { articlesApi } from "../../services/api/articlesApi";
import communityApi from "../../services/api/communityApi";
import { clubsApi } from "../../services/api";
import apiClient from "../../services/api/client";
import { getMatchLookupFixtures } from "../../services/api/predictionsApi";
import { getCurrentFootballSeason } from "../../utils/footballSeason";
import { REFEREE } from "../../services/api/endpoints";
import type { ClubCalendarFeedItem } from "../../types/club";
import type { DashboardData } from "../referee/types/RefereeTypes";
import styles from "./css/HomePage.module.css";

interface ClubUpdateItem {
  id: string;
  clubName: string;
  title: string;
  meta: string;
  date: string;
}

const quickLinks = [
  { label: "Match Lookup", path: "/match/lookup", icon: "predict" },
  { label: "Live Football", path: "/livefootball", icon: "predict" },
  { label: "Social Feed", path: "/social", icon: "chat" },
  { label: "My Clubs", path: "/clubs", icon: "home" },
  { label: "Referee Training", path: "/referee", icon: "whistle" },
  { label: "Articles", path: "/articles", icon: "article" },
  { label: "Predictions", path: "/predictions/hub", icon: "predict" },
  { label: "Coaching Hub", path: "/coaching", icon: "clipboard" },
];

const formatDate = (value?: string | null) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};

const formatHeroDate = () =>
  new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const initials = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const iconPath = (icon: string) => {
  switch (icon) {
    case "chat":
      return "M4 5h16v9H8l-4 4V5z";
    case "home":
      return "M3 11l9-7 9 7v9h-5v-6H8v6H3z";
    case "whistle":
      return "M5 12c1.4-2.1 4-2.7 5.5-2.5h2.2c.6.1.8.4 1.3 1.2.4.6 1.9.3 2.5.3.4-.5.2-1.4 1.2-1.4h3c.7 0 1 .5 1 1.1 0 2.7-2.2 4.4-4.5 4.1-1.3-.1-2.5-.1-2.8.5l-.8 2.1c-.6 1.4-2.7 3.2-5.4 2.8-2.9-.4-4.3-2.8-4.5-4.1-.2-.8-.1-2.4 1.3-4.1z";
    case "article":
      return "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5";
    case "predict":
      return "M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z";
    default:
      return "M6 4h12v16H6zM9 8h6M9 12h6M9 16h3";
  }
};

const calendarToUpdate = (item: ClubCalendarFeedItem): ClubUpdateItem | null => {
  const source = item.event ?? item.fixture;
  if (!source) return null;

  const title =
    item.item_type === "event" && item.event
      ? item.event.title
      : item.fixture?.calendar_label ?? "Club fixture";

  const meta =
    item.item_type === "event" && item.event
      ? item.event.event_type_display
      : item.fixture?.competition || "Fixture";

  return {
    id: `${item.item_type}-${source.id}`,
    clubName: source.club_name,
    title,
    meta,
    date: item.sort_datetime,
  };
};

const HomeArticleImage = ({ src }: { src?: string | null }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) return null;

  return (
    <div className={styles.articleImage}>
      <img src={src} alt="" onError={() => setFailed(true)} />
    </div>
  );
};

function SectionStatus({ query, empty, name }: {
  query: { isPending: boolean; isError: boolean; refetch: () => void };
  empty: boolean;
  name: string;
}) {
  if (query.isPending) return <p className={styles.emptyText} role="status">Loading {name}…</p>;
  if (query.isError) {
    return (
      <div className={styles.sectionStatus} role="status">
        <span>Could not load {name}.</span>
        <button type="button" className={styles.linkButton} onClick={query.refetch}>Retry</button>
      </div>
    );
  }
  return empty ? <p className={styles.emptyText}>No {name} yet.</p> : null;
}

const HomePage = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<UserData | null>(null);
  useEffect(() => {
    getUserProfile(setUserData);
  }, []);

  const season = getCurrentFootballSeason();
  const matchesQuery = useQuery({
    queryKey: ["home", "fixtures", "EPL", season],
    queryFn: () => getMatchLookupFixtures("EPL", season),
  });
  const today = new Date().toISOString().slice(0, 10);
  const upcomingFixtures = matchesQuery.data?.filter(fixture => fixture.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3) ?? [];

  const articlesQuery = useQuery({
    queryKey: ["home", "articles"],
    queryFn: () => articlesApi.getFeed({ sort: "relevance" }),
  });
  const postsQuery = useQuery({
    queryKey: ["home", "posts"],
    queryFn: () => communityApi.explorePosts({ order_by: "recent", page_size: 3 }),
  });
  const clubsQuery = useQuery({
    queryKey: ["home", "followed-clubs"],
    queryFn: async () => (await clubsApi.followed()).filter(club => !club.is_trashed),
  });
  const coursesQuery = useQuery({
    queryKey: ["home", "courses"],
    queryFn: () => apiClient.get<DashboardData>(REFEREE.DASHBOARD),
  });

  const articles = articlesQuery.data?.results.slice(0, 3) ?? [];
  const posts = postsQuery.data?.results.slice(0, 3) ?? [];
  const clubs = clubsQuery.data?.slice(0, 3) ?? [];
  const courses = coursesQuery.data?.courses ?? [];
  const clubIds = clubsQuery.data?.slice(0, 4).map(club => club.id);
  const clubCalendarQuery = useQuery({
    queryKey: ["home", "club-calendar", clubIds],
    enabled: !!clubIds?.length,
    queryFn: async () => {
      const feeds = await Promise.all(
        (clubsQuery.data ?? []).slice(0, 4).map(club => clubsApi.listCalendarFeed(club.id, { include_past: true, limit: 4 })),
      );
      return feeds.flat().map(calendarToUpdate).filter((item): item is ClubUpdateItem => !!item)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
  });
  const clubResultsQuery = useQuery({
    queryKey: ["home", "club-results", clubIds],
    enabled: !!clubIds?.length,
    queryFn: async () => {
      const lists = await Promise.all(
        (clubsQuery.data ?? []).slice(0, 4).map(async club => (
          await clubsApi.seasonResults.list(club.id)
        ).map(result => ({ ...result, club_name: club.name }))),
      );
      return lists.flat().sort((a, b) => new Date(b.match_date).getTime() - new Date(a.match_date).getTime()).slice(0, 3);
    },
  });

  const clubUpdates = clubCalendarQuery.data ?? [];
  const clubResults = clubResultsQuery.data ?? [];

  const firstName = useMemo(() => {
    if (userData?.display_name) return userData.display_name.split(" ")[0];
    if (userData?.user.first_name) return userData.user.first_name;
    if (userData?.username) return userData.username;
    return "there";
  }, [userData]);

  const activeCourses = courses.filter((course) => course.status === "active");
  const recentCourses = courses
    .filter((course) => course.status !== "locked")
    .sort((a, b) => {
      if (a.status === b.status) return b.progress_percentage - a.progress_percentage;
      return a.status === "active" ? -1 : 1;
    })
    .slice(0, 3);

  const upcomingMatches = clubUpdates.filter((item) => new Date(item.date).getTime() >= Date.now()).length;

  return (
    <div className={styles.homeShell}>
      <Sidebar />

      <main className={styles.homePage}>
        <header className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Home</h1>
          </div>
          <SocialUserButtons />
        </header>

        <section className={styles.hero}>
          <div>
            <span className={styles.heroDate}>{formatHeroDate()}</span>
            <h2 className={styles.heroTitle}>
              {getGreeting()}, {firstName}
            </h2>
            <Link className={styles.heroLink} to="/match/lookup">Find a match</Link>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.statCard}>
              <strong>{coursesQuery.isSuccess ? activeCourses.length : "—"}</strong>
              <span>Active courses</span>
            </div>
            <div className={styles.statCard}>
              <strong>{clubCalendarQuery.isSuccess ? upcomingMatches : "—"}</strong>
              <span>Upcoming club updates</span>
            </div>
            <div className={styles.statCard}>
              <strong>{postsQuery.isSuccess ? posts.length : "—"}</strong>
              <span>Recent posts</span>
            </div>
          </div>
        </section>

        <section className={styles.jumpSection}>
          <div className={styles.sectionIntro}>
            <h2>Explore xgGaffer</h2>
          </div>
          <div className={styles.quickLinks}>
            {quickLinks.map((link) => (
              <button key={link.path} type="button" onClick={() => navigate(link.path)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={iconPath(link.icon)} />
                </svg>
                {link.label}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.jumpSection} aria-labelledby="home-fixtures-heading">
          <div className={styles.sectionRow}>
            <div className={styles.sectionIntro}>
              <h2 id="home-fixtures-heading">Upcoming Premier League matches</h2>
            </div>
            <Link className={styles.fixtureLink} to="/match/lookup">All matches</Link>
          </div>
          <SectionStatus query={matchesQuery} name="upcoming matches" empty={!upcomingFixtures.length} />
          <div className={styles.fixtureGrid}>
            {upcomingFixtures.map(fixture => {
              const match = new URLSearchParams({
                home: fixture.home_team, away: fixture.away_team, league: fixture.league,
                date: fixture.date, season: fixture.season, source: "lookup",
              });
              return (
                <Link className={styles.fixtureCard} key={match.toString()} to={`/match/lookup?${match}`}>
                  <time dateTime={fixture.date}>{formatDate(`${fixture.date}T12:00:00`)}</time>
                  <strong>{fixture.home_team} vs {fixture.away_team}</strong>
                </Link>
              );
            })}
          </div>
        </section>

        <div className={styles.contentGrid}>
          <section>
            <div className={styles.sectionRow}>
              <div className={styles.sectionIntro}>
                <h2>Recommended Articles</h2>
                <p>Curated for your interests</p>
              </div>
              <button type="button" className={styles.linkButton} onClick={() => navigate("/articles")}>
                View all
              </button>
            </div>

            <SectionStatus query={articlesQuery} name="articles" empty={!articles.length} />
            <div className={styles.articleGrid}>
              {articles.map((article) => (
                <article
                  key={article.id}
                  className={styles.articleCard}
                >
                  <HomeArticleImage src={article.image_url} />
                  <div className={styles.articleMeta}>
                    <span className={styles.topicPill}>{article.topics[0]?.name ?? "Analysis"}</span>
                    <span>{article.site.name}</span>
                    <time>{formatDate(article.publication_date)}</time>
                  </div>
                  <h3><Link to={`/articles/${article.id}`}>{article.title}</Link></h3>
                  <p>{article.summary}</p>
                  <div className={styles.articleFooter}>
                    <span>{article.read_time_minutes} min read</span>
                    <span>Read</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside>
            <div className={styles.sectionRow}>
              <div className={styles.sectionIntro}>
                <h2>Recent Posts</h2>
                <p>From the social feed</p>
              </div>
              <button type="button" className={styles.linkButton} onClick={() => navigate("/social")}>
                Open feed
              </button>
            </div>
            <SectionStatus query={postsQuery} name="posts" empty={!posts.length} />
            <div className={styles.postList}>
              {posts.map((post) => (
                <button
                  type="button"
                  key={post.id}
                  className={styles.postCard}
                  onClick={() => navigate(`/social/post/${post.id}`)}
                >
                  <span className={styles.avatar}>{initials(post.author.username || "User")}</span>
                  <span className={styles.postBody}>
                    <span>@{post.author.username}</span>
                    <strong>{post.text_body}</strong>
                    <small>{post.no_of_likes} likes · {post.no_of_comments} comments</small>
                  </span>
                  <time>{formatDate(post.created_at)}</time>
                </button>
              ))}
            </div>
          </aside>
        </div>

        <section className={styles.lowerGrid}>
          <div>
            <div className={styles.sectionRow}>
              <div className={styles.sectionIntro}>
                <h2>Followed Clubs</h2>
              </div>
              <button type="button" className={styles.linkButton} onClick={() => navigate("/clubs/browse")}>
                Browse clubs
              </button>
            </div>
            <SectionStatus query={clubsQuery} name="followed clubs" empty={!clubs.length} />
            <div className={styles.clubGrid}>
              {clubs.map((club) => (
                <button
                  type="button"
                  className={styles.clubCard}
                  key={club.id}
                  onClick={() => navigate(`/clubs/${club.id}/details`)}
                >
                  <span>{initials(club.name)}</span>
                  <strong>{club.name}</strong>
                  <small>{club.fan_count ?? 0} fans</small>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className={styles.sectionRow}>
              <div className={styles.sectionIntro}>
                <h2>Recent Courses</h2>
              </div>
              <button type="button" className={styles.linkButton} onClick={() => navigate("/referee")}>
                All courses
              </button>
            </div>
            <SectionStatus query={coursesQuery} name="recent courses" empty={!recentCourses.length} />
            <div className={styles.courseGrid}>
              {recentCourses.map((course) => (
                <button
                  type="button"
                  key={course.law_number}
                  className={styles.courseCard}
                  onClick={() => navigate(`/referee/law/${course.law_number}`)}
                >
                  <span>Law {course.law_number}</span>
                  <strong>{course.title}</strong>
                  <div className={styles.progressTrack}>
                    <span style={{ width: `${course.progress_percentage}%` }} />
                  </div>
                  <small>
                    {course.progress_percentage}% · {course.status === "completed" ? "Done" : "In Progress"}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.resultsSection}>
          <div className={styles.sectionRow}>
            <div className={styles.sectionIntro}>
              <h2>Club Updates</h2>
              <p>From clubs you follow</p>
            </div>
            <button type="button" className={styles.linkButton} onClick={() => navigate("/clubs/browse")}>
              Follow clubs
            </button>
          </div>

          {!clubIds?.length && (
            <SectionStatus query={clubsQuery} name="followed clubs" empty />
          )}
          <div className={styles.updateGrid}>
            <div className={styles.updateList}>
              {!!clubIds?.length && <SectionStatus query={clubCalendarQuery} name="club events" empty={!clubUpdates.length} />}
              {clubUpdates.slice(0, 4).map((update) => (
                <div key={update.id} className={styles.updateRow}>
                  <span>{initials(update.clubName)}</span>
                  <div>
                    <strong>{update.title}</strong>
                    <small>{update.clubName} · {update.meta}</small>
                  </div>
                  <time>{formatDate(update.date)}</time>
                </div>
              ))}
            </div>

            <div className={styles.updateList}>
              {!!clubIds?.length && <SectionStatus query={clubResultsQuery} name="club results" empty={!clubResults.length} />}
              {clubResults.map((result) => (
                <div key={result.id} className={styles.updateRow}>
                  <span>{result.outcome}</span>
                  <div>
                    <strong>
                      {result.club_name} {result.goals_for} - {result.goals_against} {result.opponent_name}
                    </strong>
                    <small>{result.competition || "Club result"}</small>
                  </div>
                  <time>{formatDate(result.match_date)}</time>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
