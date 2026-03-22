const prisma = require('../lib/prisma');

// ASSIGN ROLE (Admin Only)
const assignRole = async (req, res) => {
  try {
    const { email, role } = req.body;

    await prisma.user.update({
      where: { email },
      data: { role }
    });

    res.status(200).json({ success: true, message: `Role updated to ${role}` });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
  
};

// ADD NEWS
const createNews = async (req, res) => {
  try {
    const { title, content } = req.body;

    if(!title)
      return res.status(400).json({
        success: false,
        message: "The title is required!"
      });

    if(!content)
      return res.status(400).json({
        success: false,
        message: "The content is required!"
      });

    const news = await prisma.news.create({
      data: { 
        title, 
        content, 
        authorId: req.user.id 
      }
    });

    res.status(201).json({ success: true, news });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
  
};

// EDIT NEWS
const editNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    // Find existing News to get old image path
    const oldNews = await prisma.news.findUnique({
      where: { id: parseInt(id) },
    });

    if (!oldNews)
      return res.status(404).json({ success: false, message: "News not found" });
    
    const updatedNews = await prisma.news.update({
        where: { id: parseInt(id) },
        data: {
          title, 
          content
        },
      });

    res.status(200).json({ success: true, updatedNews });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
  
};

// DELETE NEWS
const deleteNews = async (req, res) => {
  try {
    const { id } = req.params;
    const news = await prisma.news.findUnique({
      where: { id: parseInt(id) },
    });

    if (!news) 
      return res.status(404).json({ success: false, message: "News not found" });

    await prisma.news.delete({ where: { id: parseInt(id) } });

    res.status(200).json({ success: true, message: "News deleted" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
  
};

// PUBLISH NEWS (Editor Only)
const publishNews = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the specific news through the id
    const news = await prisma.news.findUnique({
      where: { id: parseInt(id) },
    });

    if (!news)
      return res.status(404).json({ success: false, message: "News not found" });

    const updatedNews = await prisma.news.update({
      where: { id: parseInt(id) },
      data: {
        published: true
      },
    });

    res.status(200).json({ success: true, message: "News published successfully", data: updatedNews });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
  
};

// SEARCH NEWS (All)
const searchNews = async (req, res) => {
  try {
    const { title } = req.query;
    const news = await prisma.news.findMany({
      where: {
        title: {
          contains: title
        },
      },
    });
    res.status(200).json({ success: true, data: news });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { 
    assignRole,
    createNews,
    editNews,
    publishNews,
    deleteNews,
    searchNews,
};