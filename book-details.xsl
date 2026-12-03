<?xml version="1.0" encoding="UTF-8"?>

<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

    <xsl:output method="html" indent="yes"/>

    <xsl:template match="/books">

        <xsl:for-each select="book">

            <!-- Store the current book's ISBN -->
            <xsl:variable name="bookISBN" select="isbn"/>

            <!-- Find the matching editorial information -->
            <xsl:variable name="details"
                select="/books/bookContents/book[@isbn = $bookISBN]"/>

            <!-- Generated book wrapper -->
            <div class="generated-book">

                <xsl:attribute name="data-isbn">
                    <xsl:value-of select="isbn"/>
                </xsl:attribute>

                
                <!-- Book cover -->
                <div class="cover-panel generated-cover">

                    <div class="cover">

                        <img>
                            <xsl:attribute name="src">
                                <xsl:text>https://covers.openlibrary.org/b/isbn/</xsl:text>
                                <xsl:value-of select="isbn"/>
                                <xsl:text>-L.jpg</xsl:text>
                            </xsl:attribute>

                            <xsl:attribute name="alt">
                                <xsl:text>Cover of </xsl:text>
                                <xsl:value-of select="title"/>
                            </xsl:attribute>
                        </img>

                    </div>

                </div>



                <!-- Book title -->
                <h1 class="generated-title">
                    <xsl:value-of select="title"/>
                </h1>

                <!-- Book author -->
                <p class="generated-author author">

                    <xsl:value-of select="author/firstname"/>

                    <xsl:text> </xsl:text>

                    <xsl:value-of select="author/lastname"/>

                </p>

                <!-- Book genres -->
                <div class="generated-genres badges">

                    <xsl:for-each select="genres/genre">

                        <span class="badge soft">
                            <xsl:value-of select="."/>

                        </span>

                    </xsl:for-each>

                </div>

                <!-- Book hook -->
                <div class="generated-hook hook">

                    <xsl:value-of select="$details/hook"/>

                </div>

                <!-- Book availability -->
                <p class="generated-stock stock">

                    <xsl:value-of select="availability"/>

                </p>

                
                <!-- Synopsis and book details -->
                <div class="about">

                    <!-- Book synopsis -->
                    <div class="generated-synopsis synopsis">

                        <h2>Synopsis</h2>

                        <xsl:for-each select="$details/synopsis/p">

                            <p>
                                <xsl:value-of select="."/>

                            </p>

                        </xsl:for-each>

                    </div>

                    <!-- Factual book details -->
                    <div class="details">

                        <div class="generated-details">

                            <h2>Details</h2>

                            <table>
                                <tr>
                                    <td>ISBN</td>
                                    <td>
                                        <xsl:value-of select="isbn"/>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Author</td>
                                    <td>
                                        <xsl:value-of select="author/firstname"/>
                                        <xsl:text> </xsl:text>
                                        <xsl:value-of select="author/lastname"/>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Genres</td>
                                    <td>
                                        <xsl:for-each select="genres/genre">
                                            <xsl:value-of select="."/>
                                            <xsl:if test="position() != last()">
                                                <xsl:text>, </xsl:text>
                                            </xsl:if>
                                        </xsl:for-each>
                                    </td>
                                </tr>

                                <tr>
                                    <td>Publisher</td>
                                    <td>
                                        <xsl:value-of select="publisher"/>
                                    </td>
                                </tr>

                                <tr>
                                    <td>Publication Date</td>
                                    <td>
                                        <xsl:value-of select="datePublished"/>
                                    </td>
                                </tr>

                                <tr>
                                    <td>Price</td>
                                    <td>
                                        <xsl:value-of select="price"/>
                                    </td>
                                </tr>

                                <tr>
                                    <td>Availability</td>
                                    <td>
                                        <xsl:value-of select="availability"/>
                                    </td>
                                </tr>

                            </table>

                        </div>

                    </div>

                </div>

                
                <!-- Customer reviews -->
                <div class="reviews generated-reviews">

                    <!-- Review summary -->
                    <div class="summary">

                        <h2>Customer Reviews</h2>

                        <!-- Average rating -->
                        <div class="big-score">
                            <xsl:value-of select="$details/reviews/@average"/>
                        </div>

                        <!-- Average rating stars -->
                        <div class="stars">

                            <span>
                                <xsl:attribute name="class">
                                    <xsl:text>fill pct-</xsl:text>
                                    <xsl:value-of
                                        select="$details/reviews/@average * 20"/>
                                </xsl:attribute>
                                ★★★★★
                            </span>

                            ★★★★★

                        </div>

                        <p class="based">
                            Based on
                            <xsl:text> </xsl:text>
                            <xsl:value-of select="$details/reviews/@count"/>
                            <xsl:text> reviews</xsl:text>
                        </p>

                        <!-- Rating breakdown -->
                        <div class="rating-breakdown">

                            <xsl:for-each select="$details/reviews/breakdown/star">

                                <div class="bar-row">

                                    <span>
                                        <xsl:value-of select="@value"/>
                                        <xsl:text> stars</xsl:text>
                                    </span>

                                    <div class="bar">

                                        <span>
                                            <xsl:attribute name="class">
                                                <xsl:text>fill pct-</xsl:text>
                                                <xsl:value-of select="@percentage"/>
                                            </xsl:attribute>
                                        </span>

                                    </div>

                                    <span>
                                        <xsl:value-of select="@count"/>
                                    </span>

                                </div>

                            </xsl:for-each>

                        </div>

                    </div>

                    <!-- Individual customer reviews -->
                    <div class="review-list">

                        <xsl:for-each select="$details/reviews/review">

                            <div class="review">

                                <div class="review-top">

                                    <!-- Reviewer initials -->
                                    <div class="avatar">
                                        <xsl:value-of select="@initials"/>
                                    </div>

                                    <!-- Reviewer name and date -->
                                    <div class="who">

                                        <xsl:value-of select="@name"/>

                                        <small>
                                            <xsl:value-of select="@date"/>
                                        </small>

                                    </div>

                                </div>

                                <!-- Individual rating -->
                                <div class="stars">

                                    <span>
                                        <xsl:attribute name="class">
                                            <xsl:text>fill pct-</xsl:text>
                                            <xsl:value-of select="@rating * 20"/>
                                        </xsl:attribute>
                                        ★★★★★
                                    </span>

                                    ★★★★★

                                </div>

                                <!-- Review heading -->
                                <h3>
                                    <xsl:value-of select="heading"/>
                                </h3>

                                <!-- Review comment -->
                                <p>
                                    <xsl:value-of select="comment"/>
                                </p>

                            </div>

                        </xsl:for-each>

                        <!-- Example reviews note -->
                        <p class="demo-note">
                            <xsl:value-of select="$details/reviews/note"/>
                        </p>

                    </div>

                </div>


                
                <!-- Recommended books -->
                <div class="generated-recommendations">

                    <div class="more">

                        <h2>
                            <xsl:value-of
                                select="$details/recommendations/@heading"/>
                        </h2>

                        <div class="more-row">

                            <xsl:for-each
                                select="$details/recommendations/bookRef">

                                <!-- Store the recommended book's ISBN -->
                                <xsl:variable name="recommendedISBN"
                                    select="@isbn"/>

                                <!-- Find the matching book in books.xml -->
                                <xsl:for-each
                                    select="/books/book[isbn = $recommendedISBN]">

                                    <a class="mini">

                                        <!-- Link to the recommended book -->
                                        <xsl:attribute name="href">
                                            <xsl:text>book.html#isbn-</xsl:text>
                                            <xsl:value-of select="isbn"/>
                                        </xsl:attribute>

                                        <!-- Book cover placeholder -->
                                        
                                        <div class="cover">

                                            <img>
                                                <xsl:attribute name="src">
                                                    <xsl:text>https://covers.openlibrary.org/b/isbn/</xsl:text>
                                                    <xsl:value-of select="isbn"/>
                                                    <xsl:text>-M.jpg</xsl:text>
                                                </xsl:attribute>

                                                <xsl:attribute name="alt">
                                                    <xsl:text>Cover of </xsl:text>
                                                    <xsl:value-of select="title"/>
                                                </xsl:attribute>
                                            </img>

                                        </div>


                                        <!-- Book title -->
                                        <span>
                                            <xsl:value-of select="title"/>
                                        </span>

                                    </a>

                                </xsl:for-each>

                            </xsl:for-each>

                        </div>

                    </div>

                </div>

            </div>

        </xsl:for-each>

    </xsl:template>

</xsl:stylesheet>
