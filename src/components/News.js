import React, { Component } from "react";
import NewsItem from "./NewsItem";

export class News extends Component {
  constructor() {
    super();
    this.state = {
      articles: [],
      loading: false,
      page: 1,
      totalResults: 20,
    };
    this.pageSize = 20;
  }

  async updateNews(targetPage) {
    const url = `https://newsapi.org/v2/everything?q=tesla&from=2026-06-08&sortBy=publishedAt&apiKey=aa2272bf8bf74c81a5f20be1aec608f2&page=${targetPage}&pageSize=${this.pageSize}`;

    this.setState({ loading: true });

    try {
      let data = await fetch(url);
      let parsedData = await data.json();

      // If NewsAPI denies access to pages beyond the free limit, it won't send articles
      if (parsedData.status === "error" || !parsedData.articles) {
        this.setState({ loading: false });
        return;
      }

      this.setState({
        articles: parsedData.articles,
        // If totalResults is huge but you're on a free plan, cap it at 100
        // so the calculation works perfectly.
        totalResults:
          parsedData.totalResults > 100 ? 100 : parsedData.totalResults,
        page: targetPage,
        loading: false,
      });
    } catch (error) {
      console.error("Failed fetching news articles:", error);
      this.setState({ loading: false });
    }
  }
  async componentDidMount() {
    this.updateNews(this.state.page);
  }

  handlePreviousClick = () => {
    this.updateNews(this.state.page - 1);
  };

  handleNextClick = () => {
    this.updateNews(this.state.page + 1);
  };

  render() {
    return (
      <div className="container my-3">
        <h1>NewsMonkey - Top Headlines</h1>
        <div className="row g-4">
          {!this.state.loading &&
            this.state.articles?.map((article) => {
              return (
                <div
                  className="col-md-4 d-flex align-items-stretch"
                  key={article.url}
                >
                  <NewsItem
                    title={article?.title ? article?.title.slice(0, 45) : ""}
                    description={
                      article?.description
                        ? article?.description.slice(0, 88)
                        : ""
                    }
                    imageUrl={article.urlToImage}
                    url={article.url}
                  />
                </div>
              );
            })}
        </div>
        <div className="container mt-3 d-flex justify-content-between">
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
                Math.ceil(this.state.totalResults / this.pageSize) ||
              this.state.loading
            }
            type="button"
            className="btn btn-secondary"
            onClick={this.handleNextClick}
          >
            Next
          </button>
        </div>
      </div>
    );
  }
}

export default News;
// pub_717398ce5d384975a137c5d09e8a30fb
// aa2272bf8bf74c81a5f20be1aec608f2
