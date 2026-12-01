<?xml version="1.0" encoding="UTF-8"?>

<xsl:stylesheet version="1.0"
        xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

        <!--This defines the output format-->
        <xsl:output method="html"
                    encoding="UTF-8"
                    indent="yes"/>
        
        <xsl:template match="/">

            <html lang="en">
                <head>

                    <meta charset="UTF-8"/>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>

                    <title>Bookshop Corner - Book Catalogue</title>

                        <style>
                            body {
                                background-color: rgba(245, 244, 220, 0.867);
                                margin: 0;
                                padding: 20px;
                            }

                            header {
                                background-color: #fffdf7;
                                text-align: center;
                                padding: 18px 10px 12px;
                            }

                            header h1 {
                                color: #640049;
                                margin: 0 0 4px;
                                font-size: 34px;
                            }

                            header p {
                                color: olive;
                                font-style: italic;
                                margin: 0;
                            }
                            nav {
                                display: flex;
                                flex-wrap: wrap;
                                justify-content: space-around;
                                gap: 8px 10px;
                                padding: 14px 20px;
                                background-color: #ede1d0;
                                border-top: 1px solid #c2a690;
                                border-bottom: 1px solid #c2a690;
                                font: 15px Arial, sans-serif;
                            }

                            nav a {
                                color: #640049;
                                text-decoration: none;
                                font-weight: bold;
                                
                            }

                            main{
                                max-width: 1200px;
                                margin: 40px auto;
                            }

                            h2 {
                                text-align: center;
                                color: #640049;
                                margin-bottom: 15px;
                                font-size: 28px;
                            }

                            .intro {
                                text-align: center;
                                margin-bottom: 25px;
                            }

                            .table-container {
                                width: 100%;
                                max-height: 70vh;
                                overflow-x: auto;
                                background-color: #fffdf7;
                                border-radius: 12px;
                                box-shadow: 0 4px 12px rgba(0,0,0,0.06);
                            }

                            table {
                                border-collapse: collapse;
                                width: 100%;
                                min-width: 1000px;
                                
                            }

                            th {
                                background-color: #640049;
                                color: white;
                                padding: 14px 10px;
                                text-align: left;
                                font-size: 14px;
                                position: sticky;
                                top: 0;
                                z-index: 1;
                            }

                            td {
                                padding: 12px 10px;
                                border-bottom: 1px solid #efe8dc;
                                color: #333333;
                                font-size: 14px;
                    
                            }

                            tr:nth-child(even) {
                                background-color: #f8f1e8;
                            }

                            tr:hover {
                                background-color: #ede1d0;
                            }

                            .in-stock {
                                color: #2e7d32;
                                font-weight: bold;
                            }

                            .out-of-stock {
                                color: #c62828;
                                font-weight: bold;
                            }
                

                            footer {
                                background-color: #eae0d5;
                                color: #3d312c;
                                padding: 25px;
                                margin-top: 40px;
                                border-top: 3px solid #c2a690;
                                text-align: center;
                                font-family: Georgia, serif;
                            }

                            footer p {
                                margin: 5px 0;
                                font-size: 13px;
                                color: #6e5d55;
                            }

                        </style>
                </head>

                <body>

                    <header>
                        <h1>Bookshop Corner</h1>
                        <p>A little corner of endless stories, where books come alive.</p>
                    </header>

                     <!-- Navigation: Home links back to main.html -->
                     <nav>
                        <a href="main.html">Home</a>
                        <a href="main.html#visit">Address</a>
                        <a href="main.html#contact">Contact Us</a>
                        <a href="books.xml">Our Books</a>
                    </nav>

                    <main>

                        <h2>Our Book Catalogue</h2>

                        <p class="intro">
                        Explore our collection of books below.
                        Find your next favourite read at Bookshop Corner!
                        </p>
                        <p class="intro">
                        Total titles: <xsl:value-of select="count(books/book)"/> |
                        In stock: <xsl:value-of select="count(books/book[availability='In Stock'])"/> |
                        Out of stock: <xsl:value-of select="count(books/book[availability='Out of Stock'])"/>
                        </p>
                        
                        <div class="table-container">

                            <table>

                                <!-- Table headings-->
                                <tr>
                                    <th>Book ID</th>
                                    <th>ISBN</th>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Publisher</th>
                                    <th>Publication Date</th>
                                    <th>Category</th>
                                    <th>Genre</th>
                                    <th>Price (Rs)</th>
                                    <th>Quantity</th>
                                    <th>Availability</th>
                                </tr>

                                <!--Loop through every book-->
                                <xsl:for-each select="books/book">

                                    <tr>
                                        <td>
                                            <xsl:value-of select="@id"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="isbn"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="title"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="author"/>
                                        </td>

                                        <td>
                                            <xsl:choose>
                                                    <xsl:when test="normalize-space(publisher) != ''">
                                                        <xsl:value-of select="publisher"/>
                                                    </xsl:when>
                                                    <xsl:otherwise>Unknown</xsl:otherwise>
                                                </xsl:choose>
                                        </td>

                                        <td>
                                            <xsl:value-of select="datePublished"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="category"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="genre"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="price"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="quantity"/>
                                        </td>
                                        
                                        <td>
                                            <xsl:choose>
                                                <xsl:when test="availability = 'In Stock'">
                                                    <span class="in-stock"><xsl:value-of select="availability"/></span>
                                                </xsl:when>
                                                <xsl:otherwise>
                                                    <span class="out-of-stock"><xsl:value-of select="availability"/></span>
                                                </xsl:otherwise>
                                            </xsl:choose>
                                        </td>
                                
                                    </tr>
                                </xsl:for-each>

                            </table>

                        </div>

                    </main>

                    <footer>
                        <p>&#169; 2026 Bookshop Corner. All rights reserved.</p>
                    </footer>

                </body>
            </html>
        
        </xsl:template>

</xsl:stylesheet>

                                

