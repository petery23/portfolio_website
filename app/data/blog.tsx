import { JSX } from 'react';
import Image from 'next/image';

export interface BlogPost {
  id: string;
  filename: string;   // shown in tree and tab, e.g. 'learning-pytorch.md'
  title: string;      // shown as <h1> inside the post
  date: string;       // e.g. 'April 23, 2026'
  content: () => JSX.Element;
}

export const BLOG_POSTS: BlogPost[] = [
  {
  id: 'blog-pytorch',
  filename: 'learning-pytorch.md',
  title: 'Learning PyTorch',
  date: 'April 23, 2026',
  content: () => (
    <>
      <h2>Background</h2>
      <p>
        I'm headed to the Chicago Cubs this summer as a software engineering intern. Go Cubs go! While
        I'm there I'd love to get involved with some of the machine learning work, especially anything
        baseball stats related. So I've been doing two things to prep. The first is just getting more
        fluent in baseball analytics. ERA, FIP, WHIP, OPS, wRC+, Stuff+, WAR. Most of these aren't in a box score, and they're the ones teams look at.
      </p>
      <p>
        The second is getting better at ML, which is what this post is about.
      </p>

      <h2>Where I'm starting from</h2>
      <p>
        I'm not starting from zero. I've done some ML before.
        I know how to clean and split data, build a network with input, hidden, and output layers, run
        it through backpropagation, and use an optimizer like Adam to update the weights. But everything
        I'd done before was in TensorFlow, and most of the research code I come across is in PyTorch.
        So I figured before the internship I should get comfortable there too.
      </p>

      <h2>Getting into PyTorch</h2>
      <p>
        I started with{' '}
        <a href="https://www.youtube.com/watch?v=V_xro1bcAuA&t=2598s" target="_blank" rel="noopener noreferrer">this YouTube video</a>,
        which I'd recommend if you're in the same spot.
        I haven't finished it yet but a few things have stood out so far.
      </p>
      <p>
        Tensors are the core data structure in PyTorch. They're basically n-dimensional arrays, kind of
        like NumPy arrays but with built-in GPU support and automatic gradient tracking. The thing that
        feels different from TensorFlow is how the computation graph gets built dynamically as you run
        code. So you can put a print statement anywhere and see what a tensor looks like at that point.
        Debugging is a lot easier that way.
      </p>
      <p>
        Building a model is also pretty clean. You define a class that extends nn.Module, set up your
        layers in __init__, and write your forward pass. The training loop is more explicit than what
        I was used to with TensorFlow's .fit(). You handle the zero_grad, forward pass, loss, and
        backward pass yourself. It's more code to write, but nothing is hidden from you.
      </p>

      <h2>What's next</h2>
      <p>
        Once I'm done with the video I want to apply this to something real. There's so much going on
        in baseball that trying to predict something like home runs or ERA from raw stats feels too
        noisy to start with. So I'm thinking of scoping it down. Given a player's recent game stats,
        can I predict how much playtime they'll get in their next game? It's a regression problem,
        I can get the data, and it's small enough that I'll finish it.
      </p>
      <p>
        I'll write a part 2 once I have something built. If you're learning this too, message me.
      </p>
    </>
  ),
},

  {
  id: 'cybersec-journey',
  filename: 'getting-into-security.md',
  title: 'Getting into security',
  date: 'April 12, 2026',
  content: () => (
    <>
      <h2>Why Cybersecurity</h2>
      <p>
        I went to Brew Miami at FIU this semester and got to talk to the CEO of Penti, Sevii, and a few
        other founders in the Cybersecurity space about what AI is doing to security work. After that I wanted to try it myself.
      </p>

      <h2>How I started</h2>
      <p>
        I started with PicoCTF, TryHackMe, and HackTheBox to learn the basics. From there I
        picked up Burp Suite, which lets you intercept HTTP requests and change them before they go out.
        I used it to try things like XSS (cross-site scripting).
      </p>
      <p>
        One thing that makes this hard to learn is that there aren't many sites you can legally test on.
        HackTheBox is one of the main ones people use. PicoCTF has a lot of challenges at different difficulties, and almost all of them have
        step-by-step writeups online for when you get stuck. I prefer PicoCTF after HackTheBox because I feel like you are forced
        to figure out more things on your own. Below are some of the PicoCTF challenges I got through while
        I was learning. The grayed out ones are the ones I finished.
      </p>
      <Image
        src="/blog_pictures/picoCTFCompleted.png"
        alt="Completed picoCTF challenges"
        width={700}
        height={400}
        quality={100}
        unoptimized
        style={{ width: '70%', height: 'auto', borderRadius: 8, margin: '12px 0' }}
      />

      <h2>What I built</h2>
      <p>
        I took what I learned and built a tool that runs recon checks against a domain: header analysis, directory fuzzing,
        subdomain enumeration, and looking for exposed files. I didn't want it to be only a scanner, so I also wrote a techniques page that explains each
        check and a tutorial for using the tool. The scanner itself is in a separate private repo since
        publishing a live scanning tool publicly is a bit sketchy. The public site linked below has the
        techniques and tutorial pages if you want to check it out.
      </p>
      <p>
        The site is at{' '}
        <a href="https://pentest-playbook.onrender.com/" target="_blank" rel="noopener noreferrer">pentest-playbook.onrender.com</a>.
      </p>
      <Image
        src="/blog_pictures/pen_test_techniques.png"
        alt="Techniques page"
        width={700}
        height={400}
        quality={100}
        unoptimized
        style={{ width: '70%', height: 'auto', borderRadius: 8, margin: '12px 0' }}
      />

    </>
  ),
},

  {
  id: 'financial-algorithm',
  filename: 'financial-algos.md',
  title: 'A trading algorithm I built at SHPE Capital',
  date: 'December 1, 2025',
  content: () => (
    <>
      <h2>SHPE Capital</h2>
      <p>
        This semester I joined a program run through SHPE (the Society of Hispanic Professional Engineers)
        on financial modeling and algorithmic trading. The point was to learn how to turn past price data
        into buy and sell signals.
      </p>

      <h2>Starting with the fundamentals</h2>
      <p>
        Before touching any code, we learned how to read and analyze a company's 10-K. A 10-K is the annual report a public company files. It has the revenue, the expenses, the risks
        and the strategy. We started here so we'd know what a company does before looking at its stock price. Below is a section from NVIDIA's 2025 10-K.
      </p>
      <Image
        src="/blog_pictures/NVIDIA_10K_section.png"
        alt="Item 7 of NVIDIA's 2025 10-K"
        width={700}
        height={400}
        quality={100}
        unoptimized
        style={{ width: '50%', height: 'auto', borderRadius: 8, margin: '12px 0' }}
      />

      <h2>Building the algorithm</h2>
      <p>
        Note: this section is the first version. I changed it in April 2026 and wrote that up under
        New fixes.
      </p>
      <p>
        At the end of the program, we were split into teams of three and told to build something using what
        we had learned. I read up on technical indicators and picked a simple moving average (SMA) crossover with an
        RSI filter.
      </p>
      <p>
        You track two moving averages, a fast one (20 days) and a slow one (50 days). When the fast one
        crosses above the slow one, the price is trending up, so that's a buy. When it crosses below, that's
        a sell. On its own that's pretty naive.
      </p>
      <p>
        So I added RSI (Relative Strength Index), which scores how overbought or oversold a stock is
        from 0 to 100. If the crossover says buy but RSI is already over 70, the stock has probably run up too
        far, so it skips the buy. Same thing the other way: if it says sell but RSI is under 30, it holds.
      </p>

      <h2>New fixes (April 2026)</h2>
      <p>
        The main issues I found with the old algorithm were that signals were rare, and when they did fire,
        they moved 100% of the portfolio at once. The new version scores each stock on three things instead: the SMA crossover, RSI, and the MACD
        histogram, which picks up when momentum is changing.
      </p>

      <h2>What I built</h2>
      <p>
        I put it all in a web app. You can plug in any ticker(s), set a date range and starting
        capital, and see how the strategy would have performed. It also allocates more capital toward the
        stocks with better Sharpe ratios instead of splitting evenly across them.
      </p>
      <p>
        The demo is live at{' '}
        <a href="https://shpe-capital-analysts-demo-group2.onrender.com" target="_blank" rel="noopener noreferrer">shpe-capital-analysts-demo-group2.onrender.com</a>.
        It can take a minute to wake up.
      </p>
      <Image
        src="/blog_pictures/SHPE_Capital_Site_Thumbnail.png"
        alt="Financial algorithm web app"
        width={700}
        height={400}
        quality={100}
        unoptimized
        style={{ width: '100%', height: 'auto', borderRadius: 8, margin: '12px 0' }}
      />
    </>
  ),
},

  // {
  //   id: 'blog-my-new-post',
  //   filename: 'my-new-post.md',
  //   title: 'My New Post',
  //   date: 'May 1, 2026',
  //   content: () => (
  //     <>
  //       <h2>Section heading</h2>
  //       <p>Write your content here.</p>
  //     </>
  //   ),
  // },
];
