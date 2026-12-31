-- La misma consulta de MOODLE.pbix. Los cursos de Moodle se eligen en q.course.
SELECT
    LOWER(CONCAT(u.firstname, ' ', u.lastname))                   AS Nombre_Completo,
    u.idnumber                                                    AS Cedula,
    LOWER(q.name)                                                 AS nombre_del_test,
    ROUND(MAX(qa.sumgrades) / q.sumgrades * q.grade, 2)           AS nota_obtenida,
    DATE_FORMAT(FROM_UNIXTIME(MAX(qa.timefinish)), '%d/%m/%Y')    AS fecha_realizacion,
    CASE
        WHEN ROUND(MAX(qa.sumgrades) / q.sumgrades * q.grade, 2) >= 8 THEN 'Aprobó'
        ELSE 'No aprobado (Debe repetir)'
    END                                                           AS estado_final
FROM mdl_user u
INNER JOIN mdl_quiz_attempts qa
    ON u.id = qa.userid
INNER JOIN mdl_quiz q
    ON qa.quiz = q.id
INNER JOIN mdl_course_modules cm
    ON cm.instance = q.id
   AND cm.course   = q.course
INNER JOIN mdl_modules m
    ON m.id   = cm.module
   AND m.name = 'quiz'
WHERE
    q.course IN (44, 56)
    AND cm.visible = 1
    AND qa.state   = 'finished'
GROUP BY
    u.id,
    u.firstname,
    u.lastname,
    u.idnumber,
    u.email,
    q.id,
    q.name,
    q.sumgrades,
    q.grade
ORDER BY
    u.lastname ASC,
    MAX(qa.timefinish) DESC
