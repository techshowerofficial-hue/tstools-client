import ToolCard from "../components/ToolCard";
import { tools } from "../tools/toolsData";
import "./Tools.css";

function Tools() {
  const categories = [...new Set(tools.map((tool) => tool.category))];

  return (
    <main className="tools-page">
      <div className="tools-header">
        <h1>All Tools</h1>
        <p>Simple and useful tools for your everyday files.</p>
      </div>

      {categories.map((category) => (
        <section className="tool-category" key={category}>
          <h2>{category}</h2>

          <div className="tools-grid">
            {tools
              .filter((tool) => tool.category === category)
              .map((tool) => (
                <ToolCard
                  key={tool.id}
                  title={tool.title}
                  description={tool.description}
                  path={tool.path}
                />
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}

export default Tools;