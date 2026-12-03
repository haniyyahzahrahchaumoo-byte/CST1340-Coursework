<?xml version="1.0" encoding="UTF-8"?>

<xsl:stylesheet version="1.0"
        xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

        <!--This defines the output format as HTML, UTF-8 encoding -->
        <xsl:output method="html"
                    encoding="UTF-8"
                    indent="yes"/>
        
        <!-- Main template: matches the root of books.xml and builds the whole page -->
        <xsl:template match="/">

            <html lang="en">
            
                <!-- Link to the shared stylesheet used by main.html -->
                <head>
                    <meta charset="UTF-8"/>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                    <title>Bookshop Corner - Book Catalogue</title>
                    <link rel="stylesheet" href="style.css"/>
                </head>


                <body>
                    <!-- Page header -->
                    <header class="header-box">
                        <h1 class="main-title">Bookshop Corner - Book Catalogue</h1>
                        <p class="tagline">A little corner of endless stories, where books come alive.</p>
                    </header>

                     <!-- Navigation: Home links back to main.html -->
                     <nav class="navbar">
                        <a href="main.html">Home</a>
                        <a href="main.html#newsletter">Newsletter</a>
                        <a href="main.html#visit">Address</a>
                        <a href="main.html#contact">Contact Us</a>
                        <a href="main.html#results" >Our Books</a>
                        <a href="wishlist.html">Wishlist</a>
                    </nav>


                    <main class="catalogue-main">

                        <h2 class="section-title">Our Book Catalogue</h2>

                        <p class="intro">
                        Explore our collection of books below.
                        Find your next favourite read at Bookshop Corner!
                        </p>

                        <!-- Summary: counts books by availability (Coming Soon books are excluded) -->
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

                                <!-- Loop through every book that is not "Coming Soon" -->
                                <xsl:for-each select="books/book[availability != 'Coming Soon']">

                                    <tr>
                                        <td>
                                           <!-- Book ID: read from the id attribute of <book> -->
                                            <xsl:value-of select="@id"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="isbn"/>
                                        </td>

                                        <td>
                                            <xsl:value-of select="title"/>
                                        </td>

                                        <td>
                                            <!-- Author: first name + space + last name -->
                                            <xsl:value-of select="author/firstname"/>
                                            <xsl:text> </xsl:text>
                                            <xsl:value-of select="author/lastname"/>
                                        </td>

                                        <td>
                                            <!-- Publisher: shows "Unknown" if the element is empty -->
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

                                        <!-- Genres: inner loop, separated by commas except after the last one -->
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

                                        <!-- Availability: green if In Stock, red otherwise -->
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

                    <!-- FOOTER -->
                    <footer id="contact" class="main-footer">
                        <div class="footer-container">

                            <!-- First column: Shop location -->
                            <div class="footer-column">
                                <h3>Visit Our Shop</h3>
                                <p>
                                    &#128205; <strong>Address:</strong><br/>
                                    Caudan Waterfront,<br/>
                                    Port Louis, Mauritius
                                </p>
                            </div>

                            <!-- Second column: Contact information -->
                            <div class="footer-column">
                                <h3>Contact Us</h3>
                                <p>
                                    &#9742; <strong>Phone:</strong><br/>
                                    <a href="tel:+2304541502">+230 454 1502</a>
                                </p>
                                <p>
                                    &#9993; <strong>Email Us:</strong><br/>
                                    <a href="mailto:Caudan@bookshopcorner.mu">Caudan@bookshopcorner.mu</a>
                                </p>
                            </div>

                            <!-- Third column: Social media -->
                            <div class="footer-column">
                                <h3>Follow Us</h3>
                                <p>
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
                                            <circle cx="12" cy="12" r="3.5"
                                                    fill="none" stroke="#fff" stroke-width="1.7"/>
                                            <circle cx="17.5" cy="6.8" r="1" fill="#fff"/>
                                        </svg>
                                        <span>Instagram</span>
                                    </a>
                                </p>
                            </div>

                        </div>
                        <!-- Copyright line -->
                        <div class="footer-bottom">
                            <p class="copyright">&#169; 2026 Bookshop Corner. All rights reserved.</p>
                        </div>
                    </footer>
                </body>
            </html>

        </xsl:template>

</xsl:stylesheet>
