import ToolCard from "../components/ToolCard";
import { tools } from "../tools/toolsData";
import "./Home.css";

function Home() {

  // Categories automatically create hongi
  const categories = [
    ...new Set(
      tools.map((tool) => tool.category)
    ),
  ];

  return (
    <main className="home">

      {/* Hero */}

      <section className="hero">

        <div className="hero-badge">
          Free & Easy to Use
        </div>

        <h1>
          Simple tools.
          <br />
          <span>Useful results.</span>
        </h1>

        <p>
          Fast and easy-to-use tools for your
          files, images and text.
        </p>

        <a
          href="#all-tools"
          className="explore-button"
        >
          Explore Tools
          <span>↓</span>
        </a>

      </section>


      {/* All Tools */}

      <section
        className="all-tools"
        id="all-tools"
      >

        <div className="section-heading">

          <h2>All Tools</h2>

          <p>
            Everything you need in one place.
          </p>

        </div>


        {/* Categories */}

        {categories.map((category) => {

          const categoryTools = tools.filter(
            (tool) =>
              tool.category === category
          );

          return (
            <div
              className="tool-category"
              key={category}
            >

              {/* Category Header */}

              <div className="category-title">

                <div>

                  <h2>
                    {category}
                  </h2>

                  <p>
                    {category === "Image Tools" &&
                      "Quick tools for your images."}

                    {category === "PDF Tools" &&
                      "Work smarter with your PDFs."}

                    {category === "Text Tools" &&
                      "Turn your text into useful files."}

                    {![
                      "Image Tools",
                      "PDF Tools",
                      "Text Tools",
                    ].includes(category) &&
                      `Useful ${category.toLowerCase()} for everyday tasks.`}
                  </p>

                </div>


                {/* Tool Count */}

                <span>
                  {categoryTools.length}{" "}
                  {categoryTools.length === 1
                    ? "Tool"
                    : "Tools"}
                </span>

              </div>


              {/* Cards */}

              <div className="home-tool-grid">

                {categoryTools.map((tool) => (

                  <ToolCard
                    key={tool.id}
                    title={tool.title}
                    description={tool.description}
                    path={tool.path}
                    type={tool.type}
                  />

                ))}

              </div>

            </div>
          );

        })}

      </section>

    </main>
  );
}

export default Home;