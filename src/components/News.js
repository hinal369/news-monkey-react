import React, { Component } from "react";
import NewsItem from "./NewsItem";
import Spinner from "./Spinner";
import InfiniteScroll from "react-infinite-scroll-component";
import PropTypes from "prop-types";

export class News extends Component {

  static defaultProps = {
    pageSize: 18,
    category: "general",
  };

  static propTypes = {
    pageSize: PropTypes.number,
    category: PropTypes.string,
  };

  capitalize = (word) => {
    return word.charAt(0).toUpperCase() + word.slice(1);
  };

  constructor() {
    super();
    this.state = {
      articles: [],
      loading: false,
      page: 1,
      totalResults: 0,
    };
  }

  async updateNews(targetPage, mount = false) {
    const { pageSize, category } = this.props;
    const apiKey = process.env.REACT_APP_NEWS_API_KEY;

    const url = `https://newsapi.org/v2/everything?q=${category}&from=2026-07-08&to=2026-07-08&sortBy=popularity&apiKey=${apiKey}&page=${targetPage}&pageSize=${pageSize}`;

    this.setState({ loading: true });

    try {
      let data = await fetch(url);
      let parsedData = await data.json();

      console.log(parsedData.status);
      
      // If NewsAPI denies access to pages beyond the free limit, it won't send articles
      if (parsedData.status === "error" || !parsedData.articles) {
        console.log("Here");
        
        this.setState({ loading: false });
        return;
      }

      this.setState({
        articles: this.state.articles.concat(parsedData.articles),
        // If totalResults is huge but you're on a free plan, cap it at 100
        // so the calculation works perfectly.
        totalResults:
          parsedData.totalResults > 100 ? 100 : parsedData.totalResults,
        page: targetPage,
        loading: false,
      });

      document.title = `${this.capitalize(category)} - NewsMonkey`;
    } catch (error) {
      console.error("Failed fetching news articles:", error);
      this.setState({ loading: false });
    }
  }

  async componentDidMount() {
    this.updateNews(this.state.page);
  }

  // handlePreviousClick = () => {
  //   this.updateNews(this.state.page - 1);
  // };

  // handleNextClick = () => {
  //   this.updateNews(this.state.page + 1);
  // };

  fetchMore = () => {
    // this.setState({
    //   page: this.state.page + 1
    // })
    this.updateNews(this.state.page + 1);
  };

  render() {
    return (
      <div className="container my-5">
        <h1 className="text-center" style={{ marginTop: "70px", marginBottom: "45px"}}
   >NewsMonkey - Top Headlines</h1>
        {this.state.loading && <Spinner />}
        <InfiniteScroll
          dataLength={this.state.articles.length}
          next={this.fetchMore}
          hasMore={this.state.articles.length !== this.state.totalResults}
          loader={this.state.loading && <Spinner />}
          endMessage={<p style={{ textAlign: "center" }}>All items loaded.</p>}
        >
          <div className="container">
            <div className="row g-4">
              {
                // !this.state.loading &&
                this.state.articles?.map((article) => {
                  return (
                    <div
                      className="col-md-4 d-flex align-items-stretch"
                      key={article.url}
                    >
                      <NewsItem
                        title={
                          article?.title ? article?.title.slice(0, 45) : ""
                        }
                        description={
                          article?.description
                            ? article?.description.slice(0, 88)
                            : ""
                        }
                        imageUrl={article.urlToImage}
                        url={article.url}
                        publishedAt={article.publishedAt}
                        source={article.source.name}
                      />
                    </div>
                  );
                })
              }
            </div>
          </div>
        </InfiniteScroll>
        {/* <div className="container mt-3 d-flex justify-content-between">
          <button
            disabled={this.state.page <= 1 || this.state.loading}
            type="button"
            className="btn btn-secondary"
            onClick={this.handlePreviousClick}
          >
            Previous
          </button>
          <button
            disabled={
              this.state.page >=
                Math.ceil(this.state.totalResults / this.props.pageSize) ||
              this.state.loading
            }
            type="button"
            className="btn btn-secondary"
            onClick={this.handleNextClick}
          >
            Next
          </button>
        </div> */}
      </div>
    );
  }
}

export default News;
// pub_717398ce5d384975a137c5d09e8a30fb
// aa2272bf8bf74c81a5f20be1aec608f2
