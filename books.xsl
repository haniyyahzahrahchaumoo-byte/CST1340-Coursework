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
                    <link rel="stylesheet" href="style.css"/>
                </head>
               

                <body>

                    <header class="header-box">
                        <h1 class="main-title">Bookshop Corner - Book Catalogue</h1>
                        <p class="tagline">A little corner of endless stories, where books come alive.</p>
                    </header>

                     <!-- Navigation: Home links back to main.html -->
                     <nav class="navbar">
                        <a href="main.html">Home</a>
                        <a href="main.html#visit">Address</a>
                        <a href="main.html#contact">Contact Us</a>
                        <a href="books.xml" >Our Books</a>
                    </nav>

                    <main class="catalogue-main">

                        <h2 class="section-title">Our Book Catalogue</h2>

                        <p class="intro">
                        Explore our collection of books below.
                        Find your next favourite read at Bookshop Corner!
                        </p>
                        <p class="intro">
                        Total titles: <xsl:value-of select="count(books/book[availability != 'Coming Soon'])"/> |
                        In stock: <xsl:value-of select="count(books/book[availability='In Stock'])"/> |
                        Out of stock: <xsl:value-of select="count(books/book[availability='Out of Stock'])"/>
                        </p>
                        
                        <div class="table-container">

                            <table class="catalogue-table">

                                <!-- Table headings-->
                                <tr>
                                    <th>Book ID</th>
                                    <th>ISBN</th>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Publisher</th>
                                    <th>Publication Date</th>
                                    <th>Genres</th>
                                    <th>Price (Rs)</th>
                                    <th>Quantity</th>
                                    <th>Availability</th>
                                </tr>

                                <!--Loop through every book-->
                                <xsl:for-each select="books/book[availability != 'Coming Soon']">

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
                                            <xsl:value-of select="author/firstname"/>
                                            <xsl:text> </xsl:text>
                                            <xsl:value-of select="author/lastname"/>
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
                                            <xsl:for-each select="genres/genre">
                                                <xsl:value-of select="."/>
                                                <xsl:if test="position() != last()">, </xsl:if>
                                            </xsl:for-each>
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

                    <footer id="contact">
                        <div class="footer-group">
                            <h3>Visit Our Shop</h3>
                            <p>
                                &#128205; <strong>Address:</strong> Caudan Waterfront, Port Louis, Mauritius
                            </p>
                        </div>

                        <div class="footer-group">
                            <h3>Contact Us</h3>
                            <p>
                                &#128222; <strong>Phone:</strong>
                                <a href="tel:+2304541502">+230 454 1502</a>
                            </p>
                            <p>
                                &#9993; <strong>Email Us:</strong>
                                <a class="email-link" href="mailto:Caudan@bookshopcorner.mu">Caudan@bookshopcorner.mu</a>
                            </p>
                        </div>
                        <div class="footer-group">
                            <h3>Follow Us</h3>
                            <p>
                                <!-- inline-flex puts the icon and the word side by side, vertically centred -->
                                <a class="insta-link"
                                href="https://www.instagram.com/bookshop_corner?lqvp=NnF5MGJhdDZ4ZG9j&amp;utm_source=qr"
                                target="_blank"
                                rel="noopener">
                                    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                                        <defs>
                                            <radialGradient id="ig-gradient" cx="30%" cy="107%" r="150%">
                                                <stop offset="0" stop-color="#fdf497"/>
                                                <stop offset="0.05" stop-color="#fdf497"/>
                                                <stop offset="0.45" stop-color="#fd5949"/>
                                                <stop offset="0.6" stop-color="#d6249f"/>
                                                <stop offset="0.9" stop-color="#285aeb"/>
                                            </radialGradient>
                                        </defs>
                                        <rect width="24" height="24" rx="6" fill="url(#ig-gradient)"/>
                                        <rect x="5" y="5" width="14" height="14" rx="4"
                                            fill="none" stroke="#fff" stroke-width="1.7"/>
                                        <circle cx="12" cy="12" r="3.3"
                                                fill="none" stroke="#fff" stroke-width="1.7"/>
                                        <circle cx="16.4" cy="7.6" r="1" fill="#fff"/>
                                    </svg>
                                    Instagram
                                </a>
                            </p>
                        </div>
                    </footer>
                </body>
            </html>
        
        </xsl:template>

</xsl:stylesheet>

                                

