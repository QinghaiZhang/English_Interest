import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="panel panel-soft" style={{ margin: "40px auto", maxWidth: "800px", padding: "24px" }}>
          <div className="section-heading">
            <h2 style={{ color: "#d32f2f" }}>⚠️ 页面渲染出错</h2>
          </div>
          <div style={{ background: "#fff3e0", padding: "16px", borderRadius: "8px", marginBottom: "16px" }}>
            <p style={{ margin: 0, fontWeight: "bold", color: "#e65100" }}>{this.state.error?.toString()}</p>
          </div>
          <details style={{ background: "#f5f5f5", padding: "16px", borderRadius: "8px" }}>
            <summary style={{ cursor: "pointer", fontWeight: "bold" }}>技术详情（点击展开）</summary>
            <pre style={{ whiteSpace: "pre-wrap", fontSize: "12px", marginTop: "8px" }}>
              {this.state.errorInfo?.componentStack}
            </pre>
          </details>
          <p style={{ textAlign: "center", marginTop: "20px" }}>
            <button
              className="button primary"
              onClick={() => window.location.href = "/"}
            >
              返回首页
            </button>
          </p>
        </section>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
